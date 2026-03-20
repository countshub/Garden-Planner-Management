import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

function PlantingTracker() {
  const [plantings, setPlantings] = useState([]);
  const [germRates, setGermRates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('plantings');
  const [plantFilter, setPlantFilter] = useState('');
  const [monthFilter, setMonthFilter] = useState('');
  const [dayFilter, setDayFilter] = useState('');
  const [dateScope, setDateScope] = useState('any');
  const [plantingNumberFilter, setPlantingNumberFilter] = useState('');

  useEffect(() => {
    fetchTrackerData();
  }, []);

  const fetchTrackerData = async () => {
    try {
      setLoading(true);
      const [plantingsRes, ratesRes] = await Promise.all([
        axios.get('/api/plantings'),
        axios.get('/api/tracker/germination-rates')
      ]);
      
      setPlantings(plantingsRes.data);
      setGermRates(ratesRes.data);
    } catch (err) {
      setError('Failed to load tracking data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updatePlanting = async (plantingId, updates) => {
    try {
      await axios.put(`/api/plantings/${plantingId}`, updates);
      fetchTrackerData();
    } catch (err) {
      setError('Failed to update planting');
      console.error(err);
    }
  };

  const plantOptions = Array.from(
    new Set([
      ...plantings.map((p) => p.name).filter(Boolean),
      ...germRates.map((r) => r.name).filter(Boolean)
    ])
  ).sort((a, b) => a.localeCompare(b));

  const matchesPlant = (name) => {
    if (!plantFilter) {
      return true;
    }

    return String(name || '').toLowerCase().includes(plantFilter.toLowerCase());
  };

  const matchesPlantingNumber = (plantingNumber) => {
    if (!plantingNumberFilter) {
      return true;
    }

    return Number(plantingNumber) === Number(plantingNumberFilter);
  };

  const matchesMonthDay = (entryMonth, entryDay) => {
    if (!monthFilter && !dayFilter) {
      return true;
    }

    const month = Number(entryMonth || 0);
    const day = Number(entryDay || 0);

    if (monthFilter && month !== Number(monthFilter)) {
      return false;
    }

    if (dayFilter && day !== Number(dayFilter)) {
      return false;
    }

    return true;
  };

  const matchesDateFilter = (planting) => {
    if (!monthFilter && !dayFilter) {
      return true;
    }

    const dateCandidates = {
      indoors: [[planting.sow_indoors_planned_month, planting.sow_indoors_planned_day]],
      outdoors: [[planting.sow_outdoors_planned_month, planting.sow_outdoors_planned_day]],
      harvest: [[planting.expected_harvest_month, planting.expected_harvest_day]],
      any: [
        [planting.sow_indoors_planned_month, planting.sow_indoors_planned_day],
        [planting.sow_outdoors_planned_month, planting.sow_outdoors_planned_day],
        [planting.expected_harvest_month, planting.expected_harvest_day]
      ]
    };

    return dateCandidates[dateScope].some(([month, day]) => matchesMonthDay(month, day));
  };

  const filteredPlantings = plantings.filter(
    (p) => matchesPlant(p.name) && matchesPlantingNumber(p.planting_number) && matchesDateFilter(p)
  );
  const filteredGermRates = germRates.filter((r) => matchesPlant(r.name));

  const exportTrackingPdf = () => {
    const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'letter' });
    const today = new Date().toLocaleDateString();
    const isPlantingsTab = activeTab === 'plantings';
    const printValueOrBox = (value) => {
      const numeric = Number(value ?? 0);
      return numeric > 0 ? numeric : '[     ]';
    };

    doc.setFontSize(16);
    doc.text('Garden Planner Management - Tracking Report', 40, 40);
    doc.setFontSize(11);
    doc.text(`Generated: ${today}`, 40, 62);
    doc.text(`View: ${isPlantingsTab ? 'Plantings' : 'Germination Rates'}`, 40, 80);
    doc.text(`Plant Filter: ${plantFilter || 'All'}`, 40, 98);
    doc.text(`Planting # Filter: ${plantingNumberFilter || 'All'}`, 300, 98);
    doc.text(
      `Date Filter: ${monthFilter || '*'} / ${dayFilter || '*'} (${dateScope})`,
      40,
      116
    );

    const headers = isPlantingsTab
      ? [['Plant', 'Variety', 'Planting #', 'To Start', 'Germinated', 'Planted', 'Status']]
      : [['Plant', 'Variety', 'Plantings', 'Started', 'Germinated', 'Germination Rate']];

    const rows = isPlantingsTab
      ? filteredPlantings.map((p) => [
          p.name,
          p.variety || '-',
          p.planting_number,
          p.quantity_to_start ?? 0,
          printValueOrBox(p.quantity_germinated),
          printValueOrBox(p.quantity_planted),
          p.completed ? 'Done' : 'In Progress'
        ])
      : filteredGermRates.map((r) => [
          r.name,
          r.variety || '-',
          r.num_plantings ?? 0,
          r.started ?? 0,
          r.germinated ?? 0,
          r.germination_rate ? `${r.germination_rate}%` : 'N/A'
        ]);

    autoTable(doc, {
      head: headers,
      body: rows,
      startY: 132,
      styles: {
        fontSize: 10,
        cellPadding: 6
      },
      headStyles: {
        fillColor: [76, 175, 80]
      },
      margin: { left: 40, right: 40 }
    });

    const suffix = isPlantingsTab ? 'plantings' : 'germination-rates';
    doc.save(`tracking-${suffix}-${today.replace(/\//g, '-')}.pdf`);
  };

  const exportTrackingCsv = () => {
    const today = new Date().toLocaleDateString();
    const isPlantingsTab = activeTab === 'plantings';
    const headers = isPlantingsTab
      ? ['Plant', 'Variety', 'Planting #', 'To Start', 'Germinated', 'Planted', 'Status']
      : ['Plant', 'Variety', 'Plantings', 'Started', 'Germinated', 'Germination Rate'];

    const rows = isPlantingsTab
      ? filteredPlantings.map((p) => [
          p.name,
          p.variety || '-',
          p.planting_number,
          p.quantity_to_start ?? 0,
          p.quantity_germinated ?? 0,
          p.quantity_planted ?? 0,
          p.completed ? 'Done' : 'In Progress'
        ])
      : filteredGermRates.map((r) => [
          r.name,
          r.variety || '-',
          r.num_plantings ?? 0,
          r.started ?? 0,
          r.germinated ?? 0,
          r.germination_rate ? `${r.germination_rate}%` : 'N/A'
        ]);

    const escapeCsvValue = (value) => `"${String(value).replace(/"/g, '""')}"`;
    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCsvValue).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const suffix = isPlantingsTab ? 'plantings' : 'germination-rates';

    link.href = url;
    link.download = `tracking-${suffix}-${today.replace(/\//g, '-')}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      <h2 style={{ marginBottom: '20px' }}>Planting Tracker</h2>

      {error && <div className="error">{error}</div>}

      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        <button 
          className="btn" 
          onClick={() => setActiveTab('plantings')}
          style={{ 
            backgroundColor: activeTab === 'plantings' ? '#4CAF50' : '#ccc',
            color: activeTab === 'plantings' ? 'white' : '#000'
          }}
        >
          Plantings
        </button>
        <button 
          className="btn"
          onClick={() => setActiveTab('rates')}
          style={{ 
            backgroundColor: activeTab === 'rates' ? '#4CAF50' : '#ccc',
            color: activeTab === 'rates' ? 'white' : '#000'
          }}
        >
          Germination Rates
        </button>
        <button
          className="btn btn-secondary"
          onClick={exportTrackingPdf}
          disabled={activeTab === 'plantings' ? filteredPlantings.length === 0 : filteredGermRates.length === 0}
          title="Export the current tracking view to a print-ready PDF"
        >
          Export PDF
        </button>
        <button
          className="btn btn-secondary"
          onClick={exportTrackingCsv}
          disabled={activeTab === 'plantings' ? filteredPlantings.length === 0 : filteredGermRates.length === 0}
          title="Export the current tracking view to CSV"
        >
          Export CSV
        </button>
      </div>

      <div
        className="card"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: '12px',
          marginBottom: '20px'
        }}
      >
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label>Plant</label>
          <input
            list="plant-options"
            value={plantFilter}
            onChange={(e) => setPlantFilter(e.target.value)}
            placeholder="All plants (example: lettuce)"
          />
          <datalist id="plant-options">
            {plantOptions.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label>Planting #</label>
          <input
            type="number"
            min="1"
            value={plantingNumberFilter}
            onChange={(e) => setPlantingNumberFilter(e.target.value)}
            placeholder="All"
          />
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label>Month</label>
          <input
            type="number"
            min="1"
            max="12"
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            placeholder="3"
          />
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label>Day</label>
          <input
            type="number"
            min="1"
            max="31"
            value={dayFilter}
            onChange={(e) => setDayFilter(e.target.value)}
            placeholder="15"
          />
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label>Date Scope</label>
          <select value={dateScope} onChange={(e) => setDateScope(e.target.value)}>
            <option value="any">Any planned date</option>
            <option value="indoors">Sow indoors date</option>
            <option value="outdoors">Sow outdoors date</option>
            <option value="harvest">Expected harvest date</option>
          </select>
        </div>
        <div className="form-group" style={{ marginBottom: 0, alignSelf: 'end' }}>
          <button
            className="btn"
            onClick={() => {
              setPlantFilter('');
              setPlantingNumberFilter('');
              setMonthFilter('');
              setDayFilter('');
              setDateScope('any');
            }}
          >
            Clear Filters
          </button>
        </div>
      </div>

      {activeTab === 'plantings' && (
        <div className="card">
          {filteredPlantings.length === 0 ? (
            <p>No plantings match current filters</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Plant</th>
                  <th>Variety</th>
                  <th>Planting #</th>
                  <th>To Start</th>
                  <th>Germinated</th>
                  <th>Planted</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredPlantings.map(p => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td>{p.variety}</td>
                    <td>{p.planting_number}</td>
                    <td>{p.quantity_to_start}</td>
                    <td>
                      <input 
                        type="number" 
                        value={p.quantity_germinated || ''} 
                        onChange={(e) => updatePlanting(p.id, { quantity_germinated: e.target.value })}
                        style={{ width: '60px' }}
                      />
                    </td>
                    <td>
                      <input 
                        type="number" 
                        value={p.quantity_planted || ''} 
                        onChange={(e) => updatePlanting(p.id, { quantity_planted: e.target.value })}
                        style={{ width: '60px' }}
                      />
                    </td>
                    <td>{p.completed ? '✓ Done' : 'In Progress'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {activeTab === 'rates' && (
        <div className="card">
          {filteredGermRates.length === 0 ? (
            <p>No germination rows match current filters</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Plant</th>
                  <th>Variety</th>
                  <th>Plantings</th>
                  <th>Started</th>
                  <th>Germinated</th>
                  <th>Germination Rate</th>
                </tr>
              </thead>
              <tbody>
                {filteredGermRates.map((r, idx) => (
                  <tr key={idx}>
                    <td>{r.name}</td>
                    <td>{r.variety}</td>
                    <td>{r.num_plantings}</td>
                    <td>{r.started}</td>
                    <td>{r.germinated}</td>
                    <td>{r.germination_rate ? `${r.germination_rate}%` : 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}

export default PlantingTracker;

import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Dashboard({ setError: setGlobalError, setSuccess }) {
  const [summary, setSummary] = useState(null);
  const [upcoming, setUpcoming] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [importing, setImporting] = useState(false);
  const [replaceExisting, setReplaceExisting] = useState(true);
  const [lastImport, setLastImport] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [summaryRes, upcomingRes] = await Promise.all([
        axios.get('/api/tracker/summary'),
        axios.get('/api/tracker/upcoming')
      ]);
      
      setSummary(summaryRes.data);
      setUpcoming(upcomingRes.data);
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleImportClick = () => {
    document.getElementById('almanacCsvInput')?.click();
  };

  const handleFileSelected = async (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('replaceExisting', String(replaceExisting));

    try {
      setImporting(true);
      setError('');
      setGlobalError('');

      const response = await axios.post('/api/import/almanac', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setLastImport(response.data);
      setSuccess(`Imported ${response.data.createdPlantings} planting rows from ${file.name}.`);
      await fetchDashboardData();
    } catch (err) {
      const message = err.response?.data?.error || 'Failed to import the Almanac CSV file.';
      setError(message);
      setGlobalError(message);
    } finally {
      setImporting(false);
      event.target.value = '';
    }
  };

  const downloadFile = async (endpoint, filename) => {
    try {
      const response = await axios.get(endpoint, { responseType: 'blob' });
      const blobUrl = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
      setSuccess(`Downloaded ${filename}.`);
    } catch (err) {
      const message = 'Failed to export file.';
      setError(message);
      setGlobalError(message);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      <h2 style={{ marginBottom: '20px' }}>Dashboard</h2>
      
      {error && <div className="error">{error}</div>}

      {summary && (
        <div className="stats">
          <div className="stat-card">
            <div className="stat-value">{summary.total_plantings || 0}</div>
            <div className="stat-label">Total Plantings</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{summary.total_started || 0}</div>
            <div className="stat-label">Seeds Started</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{summary.total_germinated || 0}</div>
            <div className="stat-label">Germinated</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{summary.total_planted || 0}</div>
            <div className="stat-label">Planted Out</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{summary.completed_plantings || 0}</div>
            <div className="stat-label">Completed</div>
          </div>
        </div>
      )}

      <div className="card">
        <h3 style={{ marginBottom: '15px' }}>This Month's Tasks</h3>
        {upcoming.length === 0 ? (
          <p style={{ color: '#666' }}>No tasks scheduled for this month</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Task</th>
                <th>Plant</th>
                <th>Variety</th>
                <th>Planting #</th>
                <th>Quantity</th>
              </tr>
            </thead>
            <tbody>
              {upcoming.map((task, idx) => (
                <tr key={idx}>
                  <td>{task.task_type}</td>
                  <td>{task.name}</td>
                  <td>{task.variety}</td>
                  <td>{task.planting_number}</td>
                  <td>{task.quantity_to_start}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '15px' }}>Quick Actions</h3>
        <input
          id="almanacCsvInput"
          type="file"
          accept=".csv,text/csv"
          onChange={handleFileSelected}
          style={{ display: 'none' }}
        />
        <div className="action-row">
          <button className="btn btn-primary" onClick={handleImportClick} disabled={importing}>
            {importing ? 'Importing CSV...' : 'Import CSV from Almanac'}
          </button>
          <button className="btn btn-secondary" onClick={() => downloadFile('/api/export/google-sheets-template', 'garden-sheet-data.txt')}>
            Export to Google Sheets
          </button>
          <button className="btn btn-secondary" onClick={() => downloadFile('/api/export/field-tracker', 'field-tracker.csv')}>
            Export Field Tracker
          </button>
        </div>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={replaceExisting}
            onChange={(event) => setReplaceExisting(event.target.checked)}
          />
          <span>Replace existing plants and plantings on import</span>
        </label>
        <p className="action-help">
          Use your raw Almanac export directly. The app will parse date ranges into sortable planting records and create tracking rows automatically.
        </p>

        {lastImport && (
          <div className="import-summary">
            <strong>Last import:</strong> {lastImport.createdPlants} plants and {lastImport.createdPlantings} planting rows loaded.
          </div>
        )}
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '15px' }}>Desktop Workflow</h3>
        <ul className="workflow-list">
          <li>Import the Almanac CSV directly into the desktop app.</li>
          <li>Plan succession batches and track started, germinated, and planted counts.</li>
          <li>Export a Google Sheets or field-ready file for tablet or paper use.</li>
          <li>Bring observations back into the app to keep one source of truth.</li>
        </ul>
      </div>
    </div>
  );
}

export default Dashboard;

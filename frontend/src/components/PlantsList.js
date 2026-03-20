import React, { useState, useEffect } from 'react';
import axios from 'axios';

function PlantsList() {
  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchPlants();
  }, []);

  const fetchPlants = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/plants');
      setPlants(res.data);
    } catch (err) {
      setError('Failed to load plants');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>Plants Database</h2>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Add Plant'}
        </button>
      </div>

      {error && <div className="error">{error}</div>}

      {showForm && <PlantForm onSuccess={fetchPlants} onCancel={() => setShowForm(false)} />}

      <div className="card">
        {plants.length === 0 ? (
          <p>No plants in database. Start by importing a CSV from Almanac.com</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Plant Name</th>
                <th>Variety</th>
                <th>Sow Indoors</th>
                <th>Sow Outdoors</th>
                <th>Harvest</th>
              </tr>
            </thead>
            <tbody>
              {plants.map(plant => (
                <tr key={plant.id}>
                  <td>{plant.name}</td>
                  <td>{plant.variety || '-'}</td>
                  <td>
                    {plant.sow_indoors_start_month ? 
                      `${plant.sow_indoors_start_month}/${plant.sow_indoors_start_day} - ${plant.sow_indoors_end_month}/${plant.sow_indoors_end_day}`
                      : '-'
                    }
                  </td>
                  <td>
                    {plant.sow_outdoors_start_month ? 
                      `${plant.sow_outdoors_start_month}/${plant.sow_outdoors_start_day} - ${plant.sow_outdoors_end_month}/${plant.sow_outdoors_end_day}`
                      : '-'
                    }
                  </td>
                  <td>
                    {plant.harvest_start_month ? 
                      `${plant.harvest_start_month}/${plant.harvest_start_day} - ${plant.harvest_end_month}/${plant.harvest_end_day}`
                      : '-'
                    }
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function PlantForm({ onSuccess, onCancel }) {
  const [formData, setFormData] = useState({
    name: '',
    variety: '',
    label: '',
    spacing: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/plants', formData);
      setFormData({ name: '', variety: '', label: '', spacing: '' });
      onSuccess();
      onCancel();
    } catch (err) {
      console.error('Failed to add plant:', err);
    }
  };

  return (
    <div className="card" style={{ marginBottom: '20px' }}>
      <h3>Add New Plant</h3>
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '15px' }}>
          <div className="form-group">
            <label>Plant Name *</label>
            <input 
              type="text" 
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required 
            />
          </div>
          <div className="form-group">
            <label>Variety</label>
            <input 
              type="text" 
              value={formData.variety}
              onChange={(e) => setFormData({ ...formData, variety: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Plant Label</label>
            <input 
              type="text" 
              value={formData.label}
              onChange={(e) => setFormData({ ...formData, label: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Spacing</label>
            <input 
              type="text" 
              value={formData.spacing}
              onChange={(e) => setFormData({ ...formData, spacing: e.target.value })}
            />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
          <button type="submit" className="btn btn-primary">Add Plant</button>
          <button type="button" className="btn" onClick={onCancel} style={{ backgroundColor: '#ccc', color: '#000' }}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default PlantsList;

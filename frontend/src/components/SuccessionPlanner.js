import React, { useState, useEffect } from 'react';
import axios from 'axios';

function SuccessionPlanner() {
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
        <h2>Succession Planting Planner</h2>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Plan Succession'}
        </button>
      </div>

      {error && <div className="error">{error}</div>}

      {showForm && <SuccessionForm plants={plants} onSuccess={fetchPlants} onCancel={() => setShowForm(false)} />}

      <div className="card">
        <h3>How Succession Planting Works</h3>
        <p>
          Succession planting allows you to space out plantings of the same crop over time, 
          ensuring a continuous harvest instead of everything ripening at once.
        </p>
        <ul style={{ marginTop: '15px', marginLeft: '20px' }}>
          <li>Select a plant and set the interval between plantings (e.g., 2 weeks)</li>
          <li>Specify how many times you want to plant it</li>
          <li>The system will automatically create planting entries at each interval</li>
          <li>You can then track each planting separately</li>
        </ul>
        <p style={{ marginTop: '15px', color: '#666', fontSize: '14px' }}>
          ✓ Great for: Lettuce, Beans, Carrots, Radishes, Peas, and other quick-growing crops
        </p>
      </div>

      <div className="card">
        <h3>Quick Tips</h3>
        <ul style={{ marginLeft: '20px' }}>
          <li><strong>Warm-season crops:</strong> Plant every 2-3 weeks from late spring through mid-summer</li>
          <li><strong>Cool-season crops:</strong> Plant every 2-3 weeks in spring and again in late summer</li>
          <li><strong>Leaf crops:</strong> Try 1-2 week intervals for continuous harvests</li>
          <li><strong>Root crops:</strong> 2-3 week intervals work well for most varieties</li>
        </ul>
      </div>
    </div>
  );
}

function SuccessionForm({ plants, onSuccess, onCancel }) {
  const [formData, setFormData] = useState({
    plant_id: '',
    num_plantings: 3,
    interval_days: 14,
    start_month: new Date().getMonth() + 1,
    start_day: 15,
    notes: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await axios.post('/api/successions/generate', formData);
      alert('Succession plantings created successfully!');
      setFormData({
        plant_id: '',
        num_plantings: 3,
        interval_days: 14,
        start_month: new Date().getMonth() + 1,
        start_day: 15,
        notes: ''
      });
      onSuccess();
      onCancel();
    } catch (err) {
      setError('Failed to create succession plantings');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card" style={{ marginBottom: '20px' }}>
      <h3>Create Succession Planting Plan</h3>
      {error && <div className="error">{error}</div>}
      
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '15px' }}>
          <div className="form-group">
            <label>Select Plant *</label>
            <select 
              value={formData.plant_id}
              onChange={(e) => setFormData({ ...formData, plant_id: e.target.value })}
              required
            >
              <option value="">-- Choose a plant --</option>
              {plants.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} {p.variety ? `(${p.variety})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Number of Plantings *</label>
            <input 
              type="number" 
              min="2" 
              max="12"
              value={formData.num_plantings}
              onChange={(e) => setFormData({ ...formData, num_plantings: parseInt(e.target.value) })}
              required 
            />
          </div>

          <div className="form-group">
            <label>Interval Between Plantings (days) *</label>
            <input 
              type="number" 
              min="1" 
              max="60"
              value={formData.interval_days}
              onChange={(e) => setFormData({ ...formData, interval_days: parseInt(e.target.value) })}
              required 
            />
          </div>

          <div className="form-group">
            <label>First Planting Date</label>
            <div style={{ display: 'flex', gap: '10px' }}>
              <input 
                type="number" 
                min="1" 
                max="12"
                placeholder="Month (1-12)"
                value={formData.start_month}
                onChange={(e) => setFormData({ ...formData, start_month: parseInt(e.target.value) })}
                style={{ width: '70px' }}
              />
              <input 
                type="number" 
                min="1" 
                max="31"
                placeholder="Day (1-31)"
                value={formData.start_day}
                onChange={(e) => setFormData({ ...formData, start_day: parseInt(e.target.value) })}
                style={{ width: '70px' }}
              />
            </div>
          </div>

          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label>Notes</label>
            <textarea 
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="e.g., Plant in raised bed A"
              style={{ minHeight: '80px' }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Creating...' : 'Create Succession Plan'}
          </button>
          <button type="button" className="btn" onClick={onCancel} style={{ backgroundColor: '#ccc', color: '#000' }}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default SuccessionPlanner;

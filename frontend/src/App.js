import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Dashboard from './components/Dashboard';
import PlantsList from './components/PlantsList';
import PlantingTracker from './components/PlantingTracker';
import SuccessionPlanner from './components/SuccessionPlanner';
import Header from './components/Header';

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    // Check API health
    axios.get('/api/health')
      .catch(err => {
        setError('Failed to connect to API. Make sure the backend is running on port 5000.');
      });
  }, []);

  const renderPage = () => {
    switch(currentPage) {
      case 'dashboard':
        return <Dashboard setError={setError} setSuccess={setSuccess} />;
      case 'plants':
        return <PlantsList />;
      case 'tracker':
        return <PlantingTracker />;
      case 'successions':
        return <SuccessionPlanner />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="App">
      <Header currentPage={currentPage} setCurrentPage={setCurrentPage} />
      
      <div className="container" style={{ marginTop: '30px' }}>
        {error && (
          <div className="error">
            {error}
            <button 
              style={{ marginLeft: '10px', cursor: 'pointer' }}
              onClick={() => setError('')}
            >
              ✕
            </button>
          </div>
        )}
        
        {success && (
          <div className="success">
            {success}
            <button 
              style={{ marginLeft: '10px', cursor: 'pointer' }}
              onClick={() => setSuccess('')}
            >
              ✕
            </button>
          </div>
        )}

        {renderPage()}
      </div>
    </div>
  );
}

export default App;

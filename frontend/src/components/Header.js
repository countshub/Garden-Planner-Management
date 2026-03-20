import React from 'react';

function Header({ currentPage, setCurrentPage }) {
  return (
    <header className="header">
      <div className="container">
        <div className="brand-lockup">
          <img src="/brand-icon.svg" alt="Garden Planner Management" className="brand-logo" />
          <div>
            <h1>Garden Planner Management</h1>
            <p className="brand-subtitle">Desktop planning, CSV import, field tracking, and succession scheduling</p>
          </div>
        </div>
        <nav className="nav">
          <a 
            href="#/" 
            onClick={() => setCurrentPage('dashboard')}
            style={{ fontWeight: currentPage === 'dashboard' ? 'bold' : 'normal' }}
          >
            Dashboard
          </a>
          <a 
            href="#/plants"
            onClick={() => setCurrentPage('plants')}
            style={{ fontWeight: currentPage === 'plants' ? 'bold' : 'normal' }}
          >
            Plants
          </a>
          <a 
            href="#/tracker"
            onClick={() => setCurrentPage('tracker')}
            style={{ fontWeight: currentPage === 'tracker' ? 'bold' : 'normal' }}
          >
            Tracking
          </a>
          <a 
            href="#/successions"
            onClick={() => setCurrentPage('successions')}
            style={{ fontWeight: currentPage === 'successions' ? 'bold' : 'normal' }}
          >
            Succession Planning
          </a>
        </nav>
      </div>
    </header>
  );
}

export default Header;

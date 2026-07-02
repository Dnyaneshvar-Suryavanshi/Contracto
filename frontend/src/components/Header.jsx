import React, { useContext, useEffect, useState } from 'react';
import { DatabaseContext } from '../context/DatabaseContext';

export default function Header({ activeTab, setActiveTab, setAuthModalOpen }) {
  const { currentUser, logoutUser } = useContext(DatabaseContext);
  const [theme, setTheme] = useState(() => localStorage.getItem('contracto_theme') || 'light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('contracto_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <header className="header">
      <div className="logo-container">
        <div className="logo-icon">C</div>
        <div className="logo-text">Contracto</div>
      </div>

      <nav className="nav-links">
        <button
          onClick={() => setActiveTab('explore')}
          className={`nav-item btn-secondary ${activeTab === 'explore' ? 'active' : ''}`}
          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
        >
          Explore Works
        </button>

        {currentUser && (
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`nav-item btn-secondary ${activeTab === 'dashboard' ? 'active' : ''}`}
            style={{ background: 'none', border: 'none', cursor: 'pointer' }}
          >
            My Dashboard
          </button>
        )}

        <button onClick={toggleTheme} className="theme-toggle-btn" title="Toggle Theme" aria-label="Toggle Theme">
          {theme === 'light' ? (
            <svg viewBox="0 0 24 24">
              <path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m0-12.728l.707.707m11.314 11.314l.707.707M12 7a5 5 0 100 10 5 5 0 000-10z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          ) : (
            <svg viewBox="0 0 24 24">
              <path d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </button>

        {currentUser ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
              <span style={{ fontWeight: '600', fontSize: '0.95rem' }}>{currentUser.username}</span>
              <span className="badge badge-primary" style={{ fontSize: '0.65rem', marginTop: '2px' }}>
                {currentUser.role.toUpperCase()}
                {currentUser.contractorId ? ` | ${currentUser.contractorId}` : ''}
                {currentUser.mlaId ? ` | ${currentUser.mlaId}` : ''}
              </span>
            </div>
            <button className="btn btn-secondary" onClick={() => { logoutUser(); setActiveTab('explore'); }}>
              Logout
            </button>
          </div>
        ) : (
          <button className="btn btn-primary" onClick={() => setAuthModalOpen(true)}>
            Login / Register
          </button>
        )}
      </nav>
    </header>
  );
}

import React, { useState } from 'react';
import { DatabaseProvider } from './context/DatabaseContext';
import Header from './components/Header';
import Explorer from './components/Explorer';
import Dashboards from './components/Dashboards';
import AuthModal from './components/AuthModal';

function AppContent() {
  const [activeTab, setActiveTab] = useState('explore');
  const [authModalOpen, setAuthModalOpen] = useState(false);

  return (
    <div className="app-container">
      <Header 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        setAuthModalOpen={setAuthModalOpen} 
      />

      <main className="main-content">
        {activeTab === 'explore' ? (
          <Explorer />
        ) : (
          <Dashboards />
        )}
      </main>

      <AuthModal 
        isOpen={authModalOpen} 
        onClose={() => setAuthModalOpen(false)} 
      />

      <footer style={{ 
        textAlign: 'center', 
        padding: '1.5rem', 
        borderTop: '1px solid var(--border-glass)', 
        color: 'var(--text-muted)', 
        fontSize: '0.85rem',
        marginTop: '3rem'
      }}>
        © 2026 Contracto Transparency Network &bull; Empowering Citizens, Ensuring Audited Progress.
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <DatabaseProvider>
      <AppContent />
    </DatabaseProvider>
  );
}

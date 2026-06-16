import React, { useState } from 'react';
import { Sparkles, Swords, Search, Flame } from 'lucide-react';
import HomeView from './components/HomeView.jsx';
import DashboardView from './components/DashboardView.jsx';
import CompareView from './components/CompareView.jsx';

function App() {
  const [currentView, setCurrentView] = useState('home'); // 'home', 'dashboard', 'compare'
  const [selectedUser, setSelectedUser] = useState('');
  const [isRoastMode, setIsRoastMode] = useState(true);

  const handleSearch = (username) => {
    setSelectedUser(username);
    setCurrentView('dashboard');
  };

  const handleNavigateHome = () => {
    setSelectedUser('');
    setCurrentView('home');
  };

  const handleNavigateCompare = () => {
    setCurrentView('compare');
  };

  return (
    <div className="app-container">
      {/* Navigation Header */}
      <header className="app-header">
        <div className="logo-container" onClick={handleNavigateHome}>
          <Sparkles className="logo-icon" />
          <span className="logo-text">GitInsight AI</span>
        </div>
        
        <nav className="nav-links">
          <button 
            className={`btn btn-secondary ${currentView === 'home' || currentView === 'dashboard' ? 'active' : ''}`}
            onClick={handleNavigateHome}
          >
            <Search size={16} />
            Analyze
          </button>
          
          <button 
            className={`btn btn-secondary ${currentView === 'compare' ? 'active' : ''}`}
            onClick={handleNavigateCompare}
          >
            <Swords size={16} />
            Versus Battle
          </button>
        </nav>
      </header>

      {/* Main Views */}
      <main style={{ flex: 1 }}>
        {currentView === 'home' && (
          <HomeView 
            onSearch={handleSearch} 
            isRoastMode={isRoastMode} 
            setIsRoastMode={setIsRoastMode} 
            onNavigateCompare={handleNavigateCompare} 
          />
        )}
        {currentView === 'dashboard' && (
          <DashboardView 
            username={selectedUser} 
            isRoastMode={isRoastMode} 
            onBack={handleNavigateHome} 
          />
        )}
        {currentView === 'compare' && (
          <CompareView 
            onBack={handleNavigateHome} 
          />
        )}
      </main>
    </div>
  );
}

export default App;

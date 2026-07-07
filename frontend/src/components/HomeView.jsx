import React, { useState, useEffect } from 'react';
import { Search, Flame, Swords, History, Zap } from 'lucide-react';
function HomeView({ onSearch, isRoastMode, setIsRoastMode, onNavigateCompare }) {
  const [usernameInput, setUsernameInput] = useState('');
  const [history, setHistory] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const MOCK_HISTORIES = [
    { username: 'torvalds', name: 'Linus Torvalds', avatarUrl: 'https://avatars.githubusercontent.com/u/1024025?v=4', aiAnalysis: { persona: 'Terminal Overlord' } },
    { username: 'gaearon', name: 'Dan Abramov', avatarUrl: 'https://avatars.githubusercontent.com/u/810438?v=4', aiAnalysis: { persona: 'State Architect' } },
    { username: 'yyx990803', name: 'Evan You', avatarUrl: 'https://avatars.githubusercontent.com/u/612810?v=4', aiAnalysis: { persona: 'Reactive Artisan' } }
  ];
  const API_BASE = import.meta.env.VITE_API_BASE_URL || '';
  const [isLocalHistory, setIsLocalHistory] = useState(false);

  useEffect(() => {
    try {
      const localHist = localStorage.getItem('gitinsight_history');
      if (localHist) {
        const parsed = JSON.parse(localHist);
        if (parsed && parsed.length > 0) {
          setHistory(parsed);
          setIsLocalHistory(true);
        } else {
          setHistory(MOCK_HISTORIES);
          setIsLocalHistory(false);
        }
      } else {
        setHistory(MOCK_HISTORIES);
        setIsLocalHistory(false);
      }
    } catch (e) {
      console.warn('Failed to load local search history:', e.message);
      setHistory(MOCK_HISTORIES);
      setIsLocalHistory(false);
    } finally {
      setIsLoadingHistory(false);
    }
  }, []);
  const handleSubmit = (e) => {
    e.preventDefault();
    if (usernameInput.trim()) {
      onSearch(usernameInput.trim());
    }
  };
  return (
    <div style={{ width: '100%' }}>
      {/* Hero Header */}
      <section className="landing-hero">
        <p className="landing-tagline">MERN + Gemini AI Stack</p>
        <h1 className="landing-title">Analyze Any GitHub Profile with AI Insights</h1>
        <p className="landing-desc text-secondary">
          Decode repositories, calculate developer personas, generate constructive roasts, compile custom readme bios, and challenge profiles in developer battle arenas.
        </p>
      </section>
      {/* Search Console */}
      <section className="search-panel glass-card">
        <form onSubmit={handleSubmit} className="search-form">
          <div className="search-input-wrapper">
            <Search className="search-input-icon" />
            <input
              type="text"
              placeholder="Enter GitHub username (e.g. torvalds)..."
              value={usernameInput}
              onChange={(e) => setUsernameInput(e.target.value)}
              className="search-input"
              autoFocus
            />
          </div>
          
          <div className="search-options">
            <div 
              className={`toggle-wrapper ${isRoastMode ? 'active' : ''}`}
              onClick={() => setIsRoastMode(!isRoastMode)}
            >
              <div className="toggle-switch"></div>
              <span className="toggle-label" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Flame size={14} color={isRoastMode ? 'var(--accent-rose)' : 'var(--text-muted)'} />
                Roast Mode: {isRoastMode ? 'ON' : 'OFF'}
              </span>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={onNavigateCompare}
              >
                <Swords size={16} />
                Versus Battle
              </button>
              
              <button 
                type="submit" 
                className={`btn ${isRoastMode ? 'btn-danger' : 'btn-primary'}`}
              >
                <Zap size={16} />
                Analyze Profile
              </button>
            </div>
          </div>
        </form>
      </section>
      {/* Historical Profiles / Suggestions */}
      <section className="history-section">
        <h2 className="section-title">
          <History size={20} className="glow-purple" style={{ color: 'var(--accent-purple)' }} />
          {isLocalHistory ? 'Your Recent Searches' : 'Trending Analyses'}
        </h2>
        
        {isLoadingHistory ? (
          <div className="loading-container" style={{ padding: '2rem' }}>
            <div className="loading-spinner" style={{ width: '2rem', height: '2rem' }}></div>
          </div>
        ) : (
          <div className="history-grid">
            {history.map((profile, i) => (
              <div 
                key={profile.username + i} 
                className="glass-card interactive history-card"
                onClick={() => onSearch(profile.username)}
              >
                <img 
                  src={profile.avatarUrl} 
                  alt={profile.username} 
                  className="avatar-small" 
                  onError={(e) => {
                    e.target.src = 'https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png';
                  }}
                />
                <div className="history-info">
                  <div className="history-name">{profile.name}</div>
                  <div className="history-username">@{profile.username}</div>
                  {profile.aiAnalysis && profile.aiAnalysis.persona && (
                    <span className="history-badge">{profile.aiAnalysis.persona}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
export default HomeView;
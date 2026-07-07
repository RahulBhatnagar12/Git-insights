import React, { useState, useEffect } from 'react';
import { Trophy, Search, ArrowRight, Star } from 'lucide-react';

export default function LeaderboardView({ onSelectUser, onBack }) {
  const [developers, setDevelopers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('All');

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  async function fetchLeaderboard() {
    setLoading(true);
    try {
      const localProfs = localStorage.getItem('gitinsight_local_profiles');
      const data = localProfs ? JSON.parse(localProfs) : [];
      
      const mapped = data.map(dev => {
        // Compute overall ratings dynamically matching dev card calculations
        const spd = Math.min(99, Math.max(50, dev.publicRepos * 3));
        const lan = Math.min(99, Math.max(45, 50 + Object.keys(dev.languages || {}).length * 8));
        const doc = 75; 
        const crd = Math.min(99, Math.max(40, 50 + (dev.starsCount || 0) * 12));
        const com = Math.min(99, Math.max(45, 45 + (dev.forksCount || 0) * 10));
        const prj = Math.min(99, Math.max(40, 50 + (dev.publicRepos || 0) * 5));
        const overall = Math.round((spd + lan + doc + crd + com + prj) / 6);
        
        const primaryLang = Object.keys(dev.languages || {})
          .sort((a, b) => dev.languages[b] - dev.languages[a])[0] || 'Unknown';
          
        return {
          ...dev,
          overall,
          primaryLang
        };
      });

      const sorted = mapped.sort((a, b) => b.overall - a.overall);
      setDevelopers(sorted);
    } catch (err) {
      console.error('Failed to load local leaderboard:', err);
    } finally {
      setLoading(false);
    }
  }

  const languagesList = ['All', ...new Set(developers.map(d => d.primaryLang).filter(l => l !== 'Unknown'))];

  const filteredDevs = developers.filter(dev => {
    const matchesSearch = dev.username.toLowerCase().includes(searchQuery.toLowerCase()) || 
      (dev.name && dev.name.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesLang = selectedLanguage === 'All' || dev.primaryLang === selectedLanguage;
    return matchesSearch && matchesLang;
  });

  return (
    <div style={{ padding: '40px 20px', maxWidth: '980px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px', margin: 0, color: 'var(--text-primary)' }}>
            🏆 Global AI Dev Leaderboard
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '4px 0 0' }}>
            Top analyzed developers ranked by their GitInsight AI Overall Rating score.
          </p>
        </div>
        <button onClick={onBack} className="btn btn-secondary">
          Back to Home
        </button>
      </div>

      {/* Filters Bar */}
      <div className="glass-card" style={{ padding: '16px', display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        {/* Search */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '6px 12px', background: 'var(--bg-tertiary)', flexGrow: 1, maxWidth: '400px' }}>
          <Search size={14} style={{ color: 'var(--text-secondary)' }} />
          <input
            type="text"
            placeholder="Search developer by username or name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ background: 'none', border: 'none', width: '100%', fontSize: '0.8rem', color: 'var(--text-primary)', outline: 'none' }}
          />
        </div>

        {/* Language Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Language:</span>
          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            style={{
              padding: '6px 12px',
              borderRadius: '8px',
              border: '1px solid var(--border-color)',
              background: 'var(--bg-secondary)',
              color: 'var(--text-primary)',
              fontSize: '0.8rem',
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            {languagesList.map(lang => (
              <option key={lang} value={lang}>{lang}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Loading state */}
      {loading ? (
        <div className="glass-card" style={{ padding: '40px', textAlign: 'center' }}>
          <div className="loading-spinner" style={{ margin: '0 auto 16px' }}></div>
          <p style={{ color: 'var(--text-primary)', fontWeight: 'bold' }}>Retrieving Leaderboard ratings...</p>
        </div>
      ) : (
        <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ color: 'var(--text-muted)', borderBottom: '1px solid var(--border-color)', background: 'rgba(255,255,255,0.02)' }}>
                <th style={{ padding: '12px 16px', width: '100px' }}>Rank</th>
                <th style={{ padding: '12px 16px' }}>Developer</th>
                <th style={{ padding: '12px 16px' }}>Persona Archetype</th>
                <th style={{ padding: '12px 16px', width: '150px' }}>Main Stack</th>
                <th style={{ padding: '12px 16px', width: '100px', textAlign: 'center' }}>AI Rating</th>
                <th style={{ padding: '12px 16px', width: '120px', textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {developers.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ padding: '40px 24px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    Your local leaderboard is empty. 🚀 Search and analyze some GitHub profiles first to see them ranked here!
                  </td>
                </tr>
              ) : filteredDevs.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ padding: '24px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    No analyzed developers found matching the filters.
                  </td>
                </tr>
              ) : (
                filteredDevs.map((dev, idx) => {
                  const isTop3 = idx < 3;
                  const trophyColor = idx === 0 ? '#fbbf24' : idx === 1 ? '#9ca3af' : '#d97706';
                  return (
                    <tr key={idx} style={{ borderBottom: '1px solid var(--border-color)', transition: 'background 0.2s' }}>
                      <td style={{ padding: '14px 16px', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                        {isTop3 ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Trophy size={14} color={trophyColor} style={{ fill: trophyColor }} />
                            <span>#{idx + 1}</span>
                          </div>
                        ) : (
                          <span>#{idx + 1}</span>
                        )}
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <img src={dev.avatarUrl} alt={dev.username} style={{ width: '32px', height: '32px', borderRadius: '50%', border: '1px solid var(--border-color)' }} />
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontWeight: 'bold', color: 'var(--text-primary)' }}>{dev.name || dev.username}</span>
                            <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>@{dev.username}</span>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--accent-purple)', background: 'rgba(139,92,246,0.1)', padding: '2px 8px', borderRadius: '4px', border: '1px solid rgba(139,92,246,0.15)' }}>
                          {dev.aiAnalysis?.persona || 'Developer'}
                        </span>
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <span style={{ fontWeight: '600', textTransform: 'uppercase', fontSize: '0.72rem', background: 'rgba(255,255,255,0.03)', padding: '3px 8px', borderRadius: '4px', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}>
                          {dev.primaryLang}
                        </span>
                      </td>
                      <td style={{ padding: '14px 16px', fontWeight: '950', fontSize: '1.05rem', color: 'var(--accent-purple)', textAlign: 'center' }}>
                        {dev.overall}
                      </td>
                      <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                        <button 
                          onClick={() => onSelectUser(dev.username)}
                          className="btn btn-secondary" 
                          style={{ padding: '4px 10px', fontSize: '0.72rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                        >
                          View Stats <ArrowRight size={10} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
}

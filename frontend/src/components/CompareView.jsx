import React, { useState } from 'react';
import { Swords, ArrowLeft, ShieldAlert, Award, Trophy, Sparkles } from 'lucide-react';

function CompareView({ onBack }) {
  const [userAInput, setUserAInput] = useState('');
  const [userBInput, setUserBInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [battleData, setBattleData] = useState(null);

  const handleBattle = async (e) => {
    e.preventDefault();
    if (!userAInput.trim() || !userBInput.trim()) {
      setError('Both usernames are required to start a battle.');
      return;
    }

    setLoading(true);
    setError('');
    setBattleData(null);

    const API_BASE = import.meta.env.VITE_API_BASE_URL || '';
    try {
      const res = await fetch(`${API_BASE}/api/compare`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userA: userAInput.trim(),
          userB: userBInput.trim()
        })
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || `Failed to compare profiles (${res.status})`);
      }

      const data = await res.json();
      setBattleData(data);
    } catch (err) {
      console.error(err);
      setError(err.message || 'An error occurred during comparison. Make sure both usernames exist.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setBattleData(null);
    setUserAInput('');
    setUserBInput('');
    setError('');
  };

  return (
    <div style={{ width: '100%' }}>
      {/* Back navigation */}
      <div className="back-btn-wrapper">
        <button className="btn btn-secondary" onClick={onBack}>
          <ArrowLeft size={16} /> Back to Search
        </button>
      </div>

      {!battleData && !loading && (
        <div className="versus-arena" style={{ maxWidth: '800px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <h1 className="landing-title" style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>
              Developer Versus Battle
            </h1>
            <p className="landing-desc" style={{ fontSize: '1.05rem' }}>
              Pit two GitHub profiles against each other. Our AI will analyze their statistics, repositories, activity levels, and persona details to declare a winner.
            </p>
          </div>

          <form onSubmit={handleBattle} className="versus-grid">
            {/* User A input */}
            <div className="glass-card compare-input-card">
              <h3 style={{ marginBottom: '1rem', color: 'var(--accent-purple)' }}>Developer A</h3>
              <input
                type="text"
                placeholder="Enter username (e.g. yyx990803)..."
                value={userAInput}
                onChange={(e) => setUserAInput(e.target.value)}
                className="search-input"
                style={{ paddingLeft: '1.25rem' }}
                required
              />
            </div>

            {/* VS Badge */}
            <div className="versus-circle-container">
              <div className="versus-badge">VS</div>
            </div>

            {/* User B input */}
            <div className="glass-card compare-input-card">
              <h3 style={{ marginBottom: '1rem', color: 'var(--accent-cyan)' }}>Developer B</h3>
              <input
                type="text"
                placeholder="Enter username (e.g. gaearon)..."
                value={userBInput}
                onChange={(e) => setUserBInput(e.target.value)}
                className="search-input"
                style={{ paddingLeft: '1.25rem' }}
                required
              />
            </div>

            {error && (
              <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', justifyCenter: 'center', gap: '8px', color: 'var(--accent-rose)', margin: '1rem 0', textAlign: 'center', justifyContent: 'center' }}>
                <ShieldAlert size={16} />
                <span>{error}</span>
              </div>
            )}

            <div style={{ gridColumn: '1 / -1', textAlign: 'center', marginTop: '1.5rem' }}>
              <button type="submit" className="btn btn-primary" style={{ padding: '1rem 2.5rem', fontSize: '1.1rem' }}>
                <Swords size={20} /> Start Battle
              </button>
            </div>
          </form>
        </div>
      )}

      {loading && (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p className="loading-text">Simulating Developer Duel...</p>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Comparing profiles, cross-referencing repositories, and retrieving Gemini AI verdicts...
          </p>
        </div>
      )}

      {battleData && (
        <div className="versus-arena" style={{ maxWidth: '900px', margin: '0 auto' }}>
          
          {/* Main battle layout */}
          <div className="versus-grid">
            
            {/* Developer A Card */}
            <div className="glass-card profile-card-main" style={{ borderTop: '4px solid var(--accent-purple)' }}>
              <img 
                src={battleData.profileA.avatarUrl} 
                alt={battleData.profileA.username} 
                className="avatar-large" 
                style={{ boxShadow: '0 0 0 3px var(--accent-purple)' }}
              />
              <h3 className="profile-name">{battleData.profileA.name}</h3>
              <span className="profile-username-link">@{battleData.profileA.username}</span>
              <div className="persona-glow-card" style={{ marginTop: '0.5rem', background: 'rgba(168, 85, 247, 0.05)', border: '1px solid rgba(168, 85, 247, 0.2)' }}>
                <div className="persona-title">Archetype</div>
                <div className="persona-value" style={{ fontSize: '1rem' }}>{battleData.profileA.aiAnalysis.persona}</div>
              </div>
            </div>

            {/* VS Badge */}
            <div className="versus-circle-container">
              <div className="versus-badge">VS</div>
            </div>

            {/* Developer B Card */}
            <div className="glass-card profile-card-main" style={{ borderTop: '4px solid var(--accent-cyan)' }}>
              <img 
                src={battleData.profileB.avatarUrl} 
                alt={battleData.profileB.username} 
                className="avatar-large" 
                style={{ boxShadow: '0 0 0 3px var(--accent-cyan)' }}
              />
              <h3 className="profile-name">{battleData.profileB.name}</h3>
              <span className="profile-username-link">@{battleData.profileB.username}</span>
              <div className="persona-glow-card" style={{ marginTop: '0.5rem', background: 'rgba(6, 182, 212, 0.05)', border: '1px solid rgba(6, 182, 212, 0.2)' }}>
                <div className="persona-title">Archetype</div>
                <div className="persona-value" style={{ fontSize: '1rem', background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-green))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{battleData.profileB.aiAnalysis.persona}</div>
              </div>
            </div>

          </div>

          {/* AI Battle Report */}
          <div className="glass-card battle-report-card">
            
            {/* Verdict */}
            <div className="verdict-banner">
              <div className="verdict-title">AI Battle Verdict</div>
              <div className="verdict-winner">{battleData.comparison.verdict}</div>
            </div>

            {/* Narrative */}
            <p className="battle-narrative">
              "{battleData.comparison.narrative}"
            </p>

            {/* Stats Table */}
            <div className="battle-table-container">
              <table className="battle-table">
                <thead>
                  <tr>
                    <th>@{battleData.profileA.username}</th>
                    <th className="center">Metric</th>
                    <th style={{ textAlign: 'right' }}>@{battleData.profileB.username}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ color: 'var(--accent-purple)', fontWeight: '600' }}>
                      {battleData.profileA.publicRepos}
                    </td>
                    <td className="center">Repositories</td>
                    <td style={{ textAlign: 'right', color: 'var(--accent-cyan)', fontWeight: '600' }}>
                      {battleData.profileB.publicRepos}
                    </td>
                  </tr>
                  
                  <tr>
                    <td style={{ color: 'var(--accent-purple)', fontWeight: '600' }}>
                      {battleData.profileA.starsCount}
                    </td>
                    <td className="center">Stargazers</td>
                    <td style={{ textAlign: 'right', color: 'var(--accent-cyan)', fontWeight: '600' }}>
                      {battleData.profileB.starsCount}
                    </td>
                  </tr>

                  <tr>
                    <td style={{ color: 'var(--accent-purple)', fontWeight: '600' }}>
                      {battleData.profileA.followers}
                    </td>
                    <td className="center">Followers</td>
                    <td style={{ textAlign: 'right', color: 'var(--accent-cyan)', fontWeight: '600' }}>
                      {battleData.profileB.followers}
                    </td>
                  </tr>

                  <tr>
                    <td>{Object.keys(battleData.profileA.languages).slice(0, 2).join(', ') || 'Unknown'}</td>
                    <td className="center">Core Stack</td>
                    <td style={{ textAlign: 'right' }}>{Object.keys(battleData.profileB.languages).slice(0, 2).join(', ') || 'Unknown'}</td>
                  </tr>

                  <tr>
                    <td>{battleData.comparison.metricsComparison.frontendStrength}</td>
                    <td className="center">Front-End</td>
                    <td style={{ textAlign: 'right' }}>{battleData.comparison.metricsComparison.frontendStrength}</td>
                  </tr>

                  <tr>
                    <td>{battleData.comparison.metricsComparison.backendStrength}</td>
                    <td className="center">Back-End</td>
                    <td style={{ textAlign: 'right' }}>{battleData.comparison.metricsComparison.backendStrength}</td>
                  </tr>

                  <tr>
                    <td>{battleData.comparison.metricsComparison.activityVolume}</td>
                    <td className="center">Activity</td>
                    <td style={{ textAlign: 'right' }}>{battleData.comparison.metricsComparison.activityVolume}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Fun Fact */}
            {battleData.comparison.funFact && (
              <div style={{ marginTop: '2rem', display: 'flex', alignItems: 'center', gap: '8px', padding: '1rem', border: '1px solid rgba(16,185,129,0.2)', borderRadius: '10px', background: 'rgba(16,185,129,0.05)' }}>
                <Award size={18} color="var(--accent-green)" />
                <span style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                  <strong>Fun Fact:</strong> {battleData.comparison.funFact}
                </span>
              </div>
            )}

            <div style={{ textAlign: 'center', marginTop: '2rem' }}>
              <button className="btn btn-secondary" onClick={handleReset}>
                Start New Battle
              </button>
            </div>

          </div>

        </div>
      )}
    </div>
  );
}

export default CompareView;

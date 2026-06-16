import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, ExternalLink, GitFork, Star, FolderGit2, Users, Calendar, 
  MapPin, Briefcase, Link as LinkIcon, Twitter, Flame, Sparkles, 
  Lightbulb, CheckCircle2, Copy, Check, RefreshCw 
} from 'lucide-react';

const LANGUAGE_COLORS = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Python: '#3572a5',
  Go: '#00add8',
  Rust: '#dea584',
  Java: '#b07219',
  C: '#555555',
  'C++': '#f34b7d',
  PHP: '#4f5d95',
  Ruby: '#701516',
  Shell: '#89e051',
  Vue: '#41b883',
  Svelte: '#ff3e00'
};

function getLanguageColor(lang) {
  return LANGUAGE_COLORS[lang] || '#8b5cf6';
}

function DashboardView({ username, isRoastMode, onBack }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('stats'); // 'stats', 'analysis', 'activity', 'readme'
  const [copied, setCopied] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    fetchProfileData();
  }, [username]);

  async function fetchProfileData(forceRefresh = false) {
    setLoading(true);
    setError('');
    
    const API_BASE = import.meta.env.VITE_API_BASE_URL || '';
    try {
      const url = `${API_BASE}/api/analyze/${username}${forceRefresh ? '?refresh=true' : ''}`;
      const res = await fetch(url);
      
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Failed to fetch profile (${res.status})`);
      }
      
      const data = await res.json();
      setProfile(data);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to analyze GitHub profile. Please try again.');
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchProfileData(true);
  };

  const copyToClipboard = () => {
    if (profile && profile.aiAnalysis && profile.aiAnalysis.readmeSuggestion) {
      navigator.clipboard.writeText(profile.aiAnalysis.readmeSuggestion);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p className="loading-text">
          {isRefreshing ? 'Re-fetching profile data...' : 'Fetching user information...'}
        </p>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Querying GitHub API and gathering Gemini AI insights...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="loading-container" style={{ gap: '1rem', textAlign: 'center' }}>
        <Flame size={48} color="var(--accent-rose)" />
        <h2 style={{ fontFamily: 'var(--font-header)', fontSize: '1.75rem' }}>Analysis Failed</h2>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '400px', margin: '0 auto' }}>{error}</p>
        <button className="btn btn-secondary" onClick={onBack} style={{ marginTop: '1rem' }}>
          <ArrowLeft size={16} /> Back to Search
        </button>
      </div>
    );
  }

  if (!profile) return null;

  // Calculate language percentages for display
  const totalLangBytes = Object.values(profile.languages).reduce((sum, bytes) => sum + bytes, 0);
  const languageList = Object.entries(profile.languages)
    .map(([name, bytes]) => ({
      name,
      bytes,
      percentage: totalLangBytes > 0 ? ((bytes / totalLangBytes) * 100) : 0
    }))
    .sort((a, b) => b.bytes - a.bytes)
    .slice(0, 6);

  return (
    <div style={{ width: '100%' }}>
      {/* Back navigation */}
      <div className="back-btn-wrapper">
        <button className="btn btn-secondary" onClick={onBack}>
          <ArrowLeft size={16} /> Back to Search
        </button>
      </div>

      <div className="dashboard-layout">
        {/* Sidebar */}
        <aside className="profile-sidebar">
          <div className="glass-card profile-card-main">
            <img 
              src={profile.avatarUrl} 
              alt={profile.username} 
              className="avatar-large"
              onError={(e) => {
                e.target.src = 'https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png';
              }}
            />
            <h2 className="profile-name">{profile.name}</h2>
            <a 
              href={`https://github.com/${profile.username}`} 
              target="_blank" 
              rel="noopener noreferrer"
              className="profile-username-link"
            >
              @{profile.username}
              <ExternalLink size={12} />
            </a>

            {profile.bio && <p className="profile-bio">{profile.bio}</p>}

            {/* AI Persona block */}
            <div className="persona-glow-card">
              <div className="persona-title">AI Persona</div>
              <div className="persona-value">{profile.aiAnalysis.persona}</div>
            </div>

            {/* Profile Metadata */}
            <div className="profile-metadata">
              {profile.location && (
                <div className="metadata-item">
                  <MapPin />
                  <span>{profile.location}</span>
                </div>
              )}
              {profile.company && (
                <div className="metadata-item">
                  <Briefcase />
                  <span>{profile.company}</span>
                </div>
              )}
              {profile.blog && (
                <div className="metadata-item">
                  <LinkIcon />
                  <a 
                    href={profile.blog.startsWith('http') ? profile.blog : `https://${profile.blog}`} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    style={{ color: 'inherit', textDecoration: 'none' }}
                  >
                    {profile.blog}
                  </a>
                </div>
              )}
              <div className="metadata-item">
                <Calendar />
                <span>
                  Joined {new Date(profile.githubCreatedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long' })}
                </span>
              </div>
            </div>

            {/* Socials & Refresh */}
            <div className="socials-row">
              {profile.twitterUsername && (
                <a 
                  href={`https://twitter.com/${profile.twitterUsername}`} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="social-link"
                >
                  <Twitter size={18} />
                </a>
              )}
              <button 
                onClick={handleRefresh} 
                className="btn btn-secondary" 
                style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', border: 'none', background: 'transparent' }}
                title="Bypass cache and force refresh"
              >
                <RefreshCw size={14} style={{ marginRight: '4px' }} />
                Recalculate
              </button>
            </div>
          </div>
        </aside>

        {/* Dashboard Tabs & Content */}
        <section className="dashboard-main">
          {/* Navigation Tabs */}
          <div className="tabs-nav">
            <button 
              className={`tab-btn ${activeTab === 'stats' ? 'active' : ''}`}
              onClick={() => setActiveTab('stats')}
            >
              Overview & Stats
            </button>
            <button 
              className={`tab-btn ${activeTab === 'analysis' ? 'active' : ''}`}
              onClick={() => setActiveTab('analysis')}
            >
              AI Insights
            </button>
            <button 
              className={`tab-btn ${activeTab === 'activity' ? 'active' : ''}`}
              onClick={() => setActiveTab('activity')}
            >
              Activity Feed
            </button>
            <button 
              className={`tab-btn ${activeTab === 'readme' ? 'active' : ''}`}
              onClick={() => setActiveTab('readme')}
            >
              Readme Builder
            </button>
          </div>

          {/* Tab Content Panels */}
          <div className="tab-content">
            
            {/* STATS TAB */}
            {activeTab === 'stats' && (
              <div>
                {/* Stats quick overview */}
                <div className="stats-grid">
                  <div className="glass-card stat-card">
                    <div className="stat-icon-container">
                      <FolderGit2 size={20} />
                    </div>
                    <div className="stat-details">
                      <span className="stat-value">{profile.publicRepos}</span>
                      <span className="stat-label">Repositories</span>
                    </div>
                  </div>

                  <div className="glass-card stat-card">
                    <div className="stat-icon-container">
                      <Users size={20} />
                    </div>
                    <div className="stat-details">
                      <span className="stat-value">{profile.followers}</span>
                      <span className="stat-label">Followers</span>
                    </div>
                  </div>

                  <div className="glass-card stat-card">
                    <div className="stat-icon-container">
                      <Star size={20} />
                    </div>
                    <div className="stat-details">
                      <span className="stat-value">{profile.starsCount}</span>
                      <span className="stat-label">Total Stars</span>
                    </div>
                  </div>

                  <div className="glass-card stat-card">
                    <div className="stat-icon-container">
                      <GitFork size={20} />
                    </div>
                    <div className="stat-details">
                      <span className="stat-value">{profile.forksCount}</span>
                      <span className="stat-label">Total Forks</span>
                    </div>
                  </div>
                </div>

                {/* Visualizations row */}
                <div className="chart-row">
                  {/* Language Stack bar representation */}
                  <div className="glass-card languages-summary">
                    <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>Codebase Composition</h3>
                    
                    {languageList.length > 0 ? (
                      <>
                        {/* Horizontal Stack Bar */}
                        <div style={{ display: 'flex', height: '18px', width: '100%', borderRadius: '9px', overflow: 'hidden', marginBottom: '1.5rem', border: '1px solid rgba(255,255,255,0.05)' }}>
                          {languageList.map((lang, index) => (
                            <div 
                              key={lang.name}
                              style={{ 
                                width: `${lang.percentage}%`, 
                                backgroundColor: getLanguageColor(lang.name),
                                height: '100%'
                              }}
                              title={`${lang.name}: ${lang.percentage.toFixed(1)}%`}
                            />
                          ))}
                        </div>
                        
                        {/* Language detailed stats */}
                        <div className="lang-list">
                          {languageList.map((lang) => (
                            <div key={lang.name} className="lang-item">
                              <div className="lang-color-name">
                                <span 
                                  className="lang-dot" 
                                  style={{ backgroundColor: getLanguageColor(lang.name) }}
                                ></span>
                                <span className="lang-name">{lang.name}</span>
                              </div>
                              <span className="lang-percent">{lang.percentage.toFixed(1)}%</span>
                            </div>
                          ))}
                        </div>
                      </>
                    ) : (
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '2rem 0' }}>
                        No language statistics found for this profile.
                      </p>
                    )}
                  </div>

                  {/* Skill levels representation */}
                  <div className="glass-card skills-donut-container">
                    <h3 style={{ fontSize: '1.1rem', alignSelf: 'flex-start' }}>Specialization Split</h3>
                    
                    <div className="skill-radar-grid">
                      <div className="skill-bar-item">
                        <div className="skill-bar-labels">
                          <span>Front-End UI</span>
                          <span>{profile.aiAnalysis.matchPercentage.frontend}%</span>
                        </div>
                        <div className="skill-bar-track">
                          <div className="skill-bar-fill frontend" style={{ width: `${profile.aiAnalysis.matchPercentage.frontend}%` }}></div>
                        </div>
                      </div>

                      <div className="skill-bar-item">
                        <div className="skill-bar-labels">
                          <span>Back-End / Databases</span>
                          <span>{profile.aiAnalysis.matchPercentage.backend}%</span>
                        </div>
                        <div className="skill-bar-track">
                          <div className="skill-bar-fill backend" style={{ width: `${profile.aiAnalysis.matchPercentage.backend}%` }}></div>
                        </div>
                      </div>

                      <div className="skill-bar-item">
                        <div className="skill-bar-labels">
                          <span>Cloud / DevOps</span>
                          <span>{profile.aiAnalysis.matchPercentage.devops}%</span>
                        </div>
                        <div className="skill-bar-track">
                          <div className="skill-bar-fill devops" style={{ width: `${profile.aiAnalysis.matchPercentage.devops}%` }}></div>
                        </div>
                      </div>

                      <div className="skill-bar-item">
                        <div className="skill-bar-labels">
                          <span>Data Science / AI</span>
                          <span>{profile.aiAnalysis.matchPercentage.dataScience}%</span>
                        </div>
                        <div className="skill-bar-track">
                          <div className="skill-bar-fill datascience" style={{ width: `${profile.aiAnalysis.matchPercentage.dataScience}%` }}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Top Repositories */}
                <div>
                  <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Sparkles size={18} color="var(--accent-cyan)" />
                    Top Repositories
                  </h3>
                  
                  {profile.topRepos && profile.topRepos.length > 0 ? (
                    <div className="repo-grid">
                      {profile.topRepos.map((repo, i) => (
                        <div key={repo.name + i} className="glass-card repo-card">
                          <div className="repo-top">
                            <div className="repo-header">
                              <a 
                                href={repo.htmlUrl} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="repo-title-link"
                              >
                                {repo.name}
                              </a>
                            </div>
                            {repo.description && <p className="repo-desc">{repo.description}</p>}
                          </div>
                          <div className="repo-meta">
                            <span className="repo-lang">
                              <span 
                                className="lang-dot" 
                                style={{ backgroundColor: getLanguageColor(repo.language) }}
                              ></span>
                              {repo.language}
                            </span>
                            <div style={{ display: 'flex', gap: '0.75rem' }}>
                              <span className="repo-stat-item"><Star size={12} /> {repo.stars}</span>
                              <span className="repo-stat-item"><GitFork size={12} /> {repo.forks}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No repositories found for this account.</p>
                  )}
                </div>
              </div>
            )}

            {/* AI INSIGHTS TAB */}
            {activeTab === 'analysis' && (
              <div className="ai-insights-grid">
                
                {/* AI Roast Component */}
                {isRoastMode && profile.aiAnalysis.roast && (
                  <div className="roast-terminal">
                    <div className="terminal-header">
                      <span className="terminal-dot red"></span>
                      <span className="terminal-dot yellow"></span>
                      <span className="terminal-dot green"></span>
                      <span className="terminal-title">gemini-ai@roast-engine:~</span>
                    </div>
                    <div className="terminal-body">
                      {profile.aiAnalysis.roast}
                    </div>
                  </div>
                )}

                {/* Strengths & Recommendations splits */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                  {/* Strengths */}
                  <div className="glass-card">
                    <h3 className="insight-card-title">
                      <CheckCircle2 size={18} />
                      Key Strengths
                    </h3>
                    <div className="strengths-list">
                      {profile.aiAnalysis.strengths.map((str, i) => (
                        <div key={i} className="strength-item">
                          <CheckCircle2 size={16} />
                          <span>{str}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recommendations */}
                  <div className="glass-card">
                    <h3 className="insight-card-title">
                      <Lightbulb size={18} />
                      Growth Checklist
                    </h3>
                    <div className="recommendations-list">
                      {profile.aiAnalysis.recommendations.map((rec, i) => (
                        <div key={i} className="rec-item">
                          <Lightbulb size={16} />
                          <span>{rec}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TIMELINE TAB */}
            {activeTab === 'activity' && (
              <div className="glass-card">
                <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Recent Actions Log</h3>
                
                {profile.recentActivity && profile.recentActivity.length > 0 ? (
                  <div className="activity-timeline">
                    {profile.recentActivity.map((act, i) => {
                      let iconType = 'default';
                      let activityText = '';
                      
                      if (act.type === 'PushEvent') {
                        iconType = 'push';
                        const commitsStr = act.details?.commitsCount === 1 ? '1 commit' : `${act.details?.commitsCount || 0} commits`;
                        const latestMsg = act.details?.latestCommitMessage ? ` - "${act.details.latestCommitMessage}"` : '';
                        activityText = `Pushed ${commitsStr} to repository ${act.repoName}${latestMsg}`;
                      } else if (act.type === 'PullRequestEvent') {
                        iconType = 'pr';
                        const action = act.details?.action || 'opened';
                        const title = act.details?.title ? ` "${act.details.title}"` : '';
                        activityText = `${action.charAt(0).toUpperCase() + action.slice(1)} Pull Request ${title} in repository ${act.repoName}`;
                      } else if (act.type === 'IssuesEvent') {
                        iconType = 'issue';
                        const action = act.details?.action || 'opened';
                        const title = act.details?.title ? ` "${act.details.title}"` : '';
                        activityText = `${action.charAt(0).toUpperCase() + action.slice(1)} Issue ${title} in repository ${act.repoName}`;
                      } else {
                        // Standard clean format for other events (e.g. CreateEvent, DeleteEvent, WatchEvent)
                        const cleanedType = act.type.replace('Event', '');
                        activityText = `${cleanedType} event recorded in repository ${act.repoName}`;
                      }

                      return (
                        <div key={i} className={`activity-item ${iconType}`}>
                          <div className="activity-details">
                            <span className="activity-title">{activityText}</span>
                            <span className="activity-time">
                              {new Date(act.createdAt).toLocaleString(undefined, { 
                                dateStyle: 'medium', 
                                timeStyle: 'short' 
                              })}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '2rem 0' }}>
                    No recent public activity logs found.
                  </p>
                )}
              </div>
            )}

            {/* README BUILDER TAB */}
            {activeTab === 'readme' && (
              <div className="glass-card readme-container">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h3 style={{ fontSize: '1.2rem' }}>AI-Generated README Snippet</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      Add this dynamic summary section to your main profile README (e.g., <code style={{ fontFamily: 'var(--font-mono)', background: 'rgba(255,255,255,0.05)', padding: '2px 4px', borderRadius: '4px' }}>github.com/{profile.username}/{profile.username}</code>).
                    </p>
                  </div>
                  
                  <button onClick={copyToClipboard} className="btn btn-primary">
                    {copied ? <Check size={16} /> : <Copy size={16} />}
                    {copied ? 'Copied!' : 'Copy Code'}
                  </button>
                </div>
                
                <div className="readme-code-box">
                  <button onClick={copyToClipboard} className="btn btn-secondary copy-btn" style={{ padding: '0.35rem 0.6rem', fontSize: '0.75rem' }}>
                    {copied ? <Check size={12} /> : <Copy size={12} />}
                  </button>
                  {profile.aiAnalysis.readmeSuggestion || 'No readme suggestions available.'}
                </div>
              </div>
            )}

          </div>
        </section>
      </div>
    </div>
  );
}

export default DashboardView;

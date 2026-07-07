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

      // Save to localStorage history and full profiles cache
      try {
        // 1. Save to basic history (for HomeView list)
        const localHist = localStorage.getItem('gitinsight_history');
        let parsedHist = localHist ? JSON.parse(localHist) : [];
        parsedHist = parsedHist.filter(item => item.username.toLowerCase() !== data.username.toLowerCase());
        parsedHist.unshift({
          username: data.username,
          name: data.name || data.username,
          avatarUrl: data.avatarUrl,
          aiAnalysis: { persona: data.aiAnalysis?.persona || 'Developer' }
        });
        localStorage.setItem('gitinsight_history', JSON.stringify(parsedHist.slice(0, 5)));

        // 2. Save full profile details (for local LeaderboardView)
        const localProfs = localStorage.getItem('gitinsight_local_profiles');
        let parsedProfs = localProfs ? JSON.parse(localProfs) : [];
        parsedProfs = parsedProfs.filter(item => item.username.toLowerCase() !== data.username.toLowerCase());
        parsedProfs.unshift(data);
        localStorage.setItem('gitinsight_local_profiles', JSON.stringify(parsedProfs.slice(0, 20)));
      } catch (err) {
        console.warn('Failed to write local cache:', err.message);
      }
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

  // AI Resume & Portfolio States & Retrieve Functions
  const [resumeData, setResumeData] = useState(null);
  const [loadingResume, setLoadingResume] = useState(false);
  const [resumeError, setResumeError] = useState('');
  const [portfolioTheme, setPortfolioTheme] = useState('glass'); // 'glass', 'cyberpunk', 'minimal'

  useEffect(() => {
    if ((activeTab === 'resume' || activeTab === 'devcard') && !resumeData) {
      fetchResumeData();
    }
  }, [activeTab]);

  async function fetchResumeData() {
    setLoadingResume(true);
    setResumeError('');
    const API_BASE = import.meta.env.VITE_API_BASE_URL || '';
    try {
      const res = await fetch(`${API_BASE}/api/resume/${username}`);
      if (!res.ok) {
        throw new Error('Failed to generate resume');
      }
      const data = await res.json();
      setResumeData(data.resume);
    } catch (err) {
      console.error(err);
      setResumeError('Could not generate your AI Resume. Please try again.');
    } finally {
      setLoadingResume(false);
    }
  }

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
            <button 
              className={`tab-btn ${activeTab === 'resume' ? 'active' : ''}`}
              onClick={() => setActiveTab('resume')}
            >
              AI Resume & Portfolio
            </button>
            <button 
              className={`tab-btn ${activeTab === 'devcard' ? 'active' : ''}`}
              onClick={() => setActiveTab('devcard')}
            >
              AI Developer Card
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

            {/* AI RESUME & PORTFOLIO BUILDER TAB */}
            {activeTab === 'resume' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                
                <style>{`
                  @media print {
                    body * {
                      visibility: hidden;
                    }
                    #printable-resume-sheet, #printable-resume-sheet * {
                      visibility: visible;
                    }
                    #printable-resume-sheet {
                      position: absolute;
                      left: 0;
                      top: 0;
                      width: 100%;
                      background: white !important;
                      color: #111827 !important;
                      padding: 20px !important;
                      margin: 0 !important;
                      box-shadow: none !important;
                      border: none !important;
                    }
                    .print-hide {
                      display: none !important;
                    }
                  }
                `}</style>

                {/* Theme Selector & Actions Bar */}
                <div className="glass-card print-hide" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', padding: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Portfolio Theme:</span>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      {['glass', 'cyberpunk', 'minimal'].map(t => (
                        <button
                          key={t}
                          onClick={() => setPortfolioTheme(t)}
                          className={`btn ${portfolioTheme === t ? 'btn-primary' : 'btn-secondary'}`}
                          style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem', textTransform: 'capitalize' }}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <button 
                    disabled={loadingResume || !resumeData}
                    onClick={() => window.print()} 
                    className="btn btn-primary"
                    style={{ gap: '8px' }}
                  >
                    🖨️ Export PDF / Print Resume
                  </button>
                </div>

                {/* Loading / Error states */}
                {loadingResume && (
                  <div className="glass-card" style={{ padding: '40px', textAlign: 'center' }}>
                    <div className="loading-spinner" style={{ margin: '0 auto 16px' }}></div>
                    <p style={{ color: 'var(--text-primary)', fontWeight: 'bold' }}>Generating AI Resume & Portfolio...</p>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Molding repository structures into career milestones...</p>
                  </div>
                )}

                {resumeError && (
                  <div className="glass-card" style={{ padding: '30px', textAlign: 'center', color: 'var(--accent-rose)' }}>
                    <p style={{ fontWeight: 'bold' }}>{resumeError}</p>
                    <button className="btn btn-secondary" onClick={fetchResumeData} style={{ marginTop: '10px' }}>Retry</button>
                  </div>
                )}

                {/* Live Preview Display (Theme Aware) */}
                {!loadingResume && resumeData && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    
                    {/* Live Portfolio Interactive Preview */}
                    <div className="print-hide">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                        <Sparkles size={14} style={{ color: 'var(--accent-purple)' }} />
                        <span style={{ fontSize: '0.78rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-muted)' }}>
                          Interactive Portfolio Preview (Public Landing Page)
                        </span>
                      </div>
                      
                      {/* Theme classes wrapper */}
                      <div 
                        style={{
                          borderRadius: '12px',
                          overflow: 'hidden',
                          border: portfolioTheme === 'cyberpunk' ? '2px solid #39ff14' : portfolioTheme === 'minimal' ? '1px solid #d1d5db' : '1px solid var(--border-color)',
                          background: portfolioTheme === 'cyberpunk' ? '#0d0d0d' : portfolioTheme === 'minimal' ? '#ffffff' : 'var(--bg-secondary)',
                          color: portfolioTheme === 'cyberpunk' ? '#39ff14' : portfolioTheme === 'minimal' ? '#111827' : 'var(--text-primary)',
                          fontFamily: portfolioTheme === 'cyberpunk' ? 'Courier New, monospace' : 'inherit',
                          padding: '30px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '24px',
                          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
                        }}
                      >
                        {/* Portfolio Hero Header */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', borderBottom: portfolioTheme === 'minimal' ? '2px solid #111827' : '1px solid rgba(255,255,255,0.1)', paddingBottom: '20px' }}>
                          <img 
                            src={profile.avatarUrl} 
                            alt={profile.name} 
                            style={{ 
                              width: '80px', 
                              height: '80px', 
                              borderRadius: portfolioTheme === 'minimal' ? '0' : '50%',
                              border: portfolioTheme === 'cyberpunk' ? '2px solid #39ff14' : '2px solid var(--accent-purple)' 
                            }} 
                          />
                          <div>
                            <h1 style={{ fontSize: '1.75rem', fontWeight: '800', margin: 0 }}>{profile.name || profile.username}</h1>
                            <p style={{ 
                              fontSize: '1rem', 
                              fontWeight: '600', 
                              color: portfolioTheme === 'cyberpunk' ? '#00ffff' : portfolioTheme === 'minimal' ? '#4b5563' : 'var(--accent-purple)', 
                              margin: '4px 0 0' 
                            }}>
                              🚀 {resumeData.headline}
                            </p>
                          </div>
                        </div>

                        {/* Summary Section */}
                        <div>
                          <h3 style={{ fontSize: '1rem', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '8px' }}>About Me</h3>
                          <p style={{ fontSize: '0.9rem', lineHeight: '1.5rem', color: portfolioTheme === 'minimal' ? '#374151' : 'var(--text-secondary)' }}>
                            {resumeData.summary}
                          </p>
                        </div>

                        {/* Core Skills section */}
                        <div>
                          <h3 style={{ fontSize: '1rem', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '10px' }}>Core Tech Stack</h3>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {resumeData.keySkills.map((skill, index) => (
                              <span 
                                key={index} 
                                style={{
                                  fontSize: '0.78rem',
                                  fontWeight: 'bold',
                                  padding: '4px 10px',
                                  borderRadius: portfolioTheme === 'minimal' ? '2px' : '20px',
                                  background: portfolioTheme === 'cyberpunk' ? 'transparent' : portfolioTheme === 'minimal' ? '#f3f4f6' : 'rgba(255,255,255,0.03)',
                                  border: portfolioTheme === 'cyberpunk' ? '1px solid #39ff14' : '1px solid var(--border-color)',
                                  color: portfolioTheme === 'cyberpunk' ? '#39ff14' : portfolioTheme === 'minimal' ? '#111827' : 'var(--text-primary)'
                                }}
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Projects section */}
                        <div>
                          <h3 style={{ fontSize: '1rem', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '14px' }}>Featured Projects</h3>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
                            {resumeData.projects.map((proj, idx) => (
                              <div 
                                key={idx} 
                                style={{
                                  padding: '16px',
                                  borderRadius: portfolioTheme === 'minimal' ? '0' : '8px',
                                  background: portfolioTheme === 'cyberpunk' ? 'transparent' : portfolioTheme === 'minimal' ? '#f9fafb' : 'rgba(255,255,255,0.01)',
                                  border: portfolioTheme === 'cyberpunk' ? '1px solid #00ffff' : '1px solid var(--border-color)',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: '10px'
                                }}
                              >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                                  <h4 style={{ fontSize: '0.95rem', fontWeight: 'bold', margin: 0 }}>{proj.name}</h4>
                                  <span style={{ fontSize: '0.7rem', color: portfolioTheme === 'cyberpunk' ? '#39ff14' : 'var(--text-secondary)', fontWeight: 'bold' }}>
                                    {proj.role}
                                  </span>
                                </div>
                                <p style={{ fontSize: '0.8rem', color: portfolioTheme === 'minimal' ? '#4b5563' : 'var(--text-secondary)', margin: 0 }}>
                                  {proj.description}
                                </p>
                                <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.78rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                  {proj.bulletPoints.map((bp, bidx) => (
                                    <li key={bidx} style={{ color: portfolioTheme === 'minimal' ? '#374151' : 'var(--text-primary)' }}>{bp}</li>
                                  ))}
                                </ul>
                              </div>
                            ))}
                          </div>
                        </div>

                      </div>
                    </div>

                    {/* Printable A4 Resume Sheet */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <span className="print-hide" style={{ fontSize: '0.78rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-muted)' }}>
                        A4 PDF Resume Layout Sheet
                      </span>
                      
                      <div 
                        id="printable-resume-sheet" 
                        style={{
                          background: 'white',
                          color: '#111827',
                          fontFamily: 'system-ui, -apple-system, sans-serif',
                          padding: '40px',
                          border: '1px solid #e5e7eb',
                          borderRadius: '8px',
                          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '20px'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '2px solid #111827', paddingBottom: '14px' }}>
                          <div>
                            <h2 style={{ fontSize: '1.8rem', fontWeight: '800', margin: 0, color: '#111827' }}>{profile.name || profile.username}</h2>
                            <p style={{ fontSize: '1rem', fontWeight: 'bold', color: '#4b5563', margin: '2px 0 0' }}>{resumeData.headline}</p>
                          </div>
                          <div style={{ textAlign: 'right', fontSize: '0.78rem', color: '#374151', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                            <span>📧 {profile.username}@github.com</span>
                            <span>🌐 github.com/{profile.username}</span>
                            {profile.location && <span>📍 {profile.location}</span>}
                          </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <h4 style={{ fontSize: '0.85rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #e5e7eb', paddingBottom: '4px', margin: 0, color: '#111827' }}>
                            Professional Summary
                          </h4>
                          <p style={{ fontSize: '0.82rem', lineHeight: '1.4rem', color: '#374151', margin: 0 }}>
                            {resumeData.summary}
                          </p>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <h4 style={{ fontSize: '0.85rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #e5e7eb', paddingBottom: '4px', margin: 0, color: '#111827' }}>
                            Technical Skills
                          </h4>
                          <p style={{ fontSize: '0.82rem', color: '#374151', margin: 0, lineHeight: '1.35rem' }}>
                            <strong>Languages & Core Tech Stack:</strong> {resumeData.keySkills.join(', ')}
                            <br />
                            <strong>Roles & Focus Areas:</strong> {resumeData.suggestedRoles.join(', ')}
                            <br />
                            <strong>Methodologies:</strong> {resumeData.softSkills.join(', ')}
                          </p>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          <h4 style={{ fontSize: '0.85rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #e5e7eb', paddingBottom: '4px', margin: 0, color: '#111827' }}>
                            Featured Open Source Projects & Accomplishments
                          </h4>
                          
                          {resumeData.projects.map((proj, idx) => (
                            <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                                <span style={{ fontSize: '0.9rem', fontWeight: 'bold', color: '#111827' }}>{proj.name}</span>
                                <span style={{ fontSize: '0.78rem', fontWeight: 'bold', color: '#4b5563' }}>{proj.role}</span>
                              </div>
                              <p style={{ fontSize: '0.8rem', color: '#4b5563', margin: 0, fontStyle: 'italic' }}>{proj.description}</p>
                              <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.8rem', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                                {proj.bulletPoints.map((bp, bidx) => (
                                  <li key={bidx} style={{ color: '#374151' }}>{bp}</li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>

                      </div>
                    </div>

                  </div>
                )}

              </div>
            )}

            {/* AI DEVELOPER COLLECTIBLE CARD & CAREER ESTIMATOR TAB */}
            {activeTab === 'devcard' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                
                {/* Loading / Error states */}
                {loadingResume && (
                  <div className="glass-card" style={{ padding: '40px', textAlign: 'center' }}>
                    <div className="loading-spinner" style={{ margin: '0 auto 16px' }}></div>
                    <p style={{ color: 'var(--text-primary)', fontWeight: 'bold' }}>Generating Dev Card & Career Forecast...</p>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Compiling FIFA stats and company alignment metrics...</p>
                  </div>
                )}

                {resumeError && (
                  <div className="glass-card" style={{ padding: '30px', textAlign: 'center', color: 'var(--accent-rose)' }}>
                    <p style={{ fontWeight: 'bold' }}>{resumeError}</p>
                    <button className="btn btn-secondary" onClick={fetchResumeData} style={{ marginTop: '10px' }}>Retry</button>
                  </div>
                )}

                {/* Main Dev Card Layout */}
                {!loadingResume && resumeData && (() => {
                  const spd = Math.min(99, Math.max(50, profile.publicRepos * 3 + (profile.recentActivity?.length || 0) * 2));
                  const lan = Math.min(99, Math.max(45, 50 + Object.keys(profile.languages || {}).length * 8));
                  const doc = profile.bio ? 85 : 55;
                  const crd = Math.min(99, Math.max(40, 50 + (profile.starsCount || 0) * 12));
                  const com = Math.min(99, Math.max(45, 45 + (profile.forksCount || 0) * 10));
                  const prj = Math.min(99, Math.max(40, 50 + (profile.topRepos?.length || 0) * 10));
                  const overall = Math.round((spd + lan + doc + crd + com + prj) / 6);

                  return (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px', alignItems: 'start' }}>
                      
                      {/* Left: Collectible Card */}
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                        <div style={{ fontSize: '0.78rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-muted)' }}>
                          ✨ 3D-Like FIFA Dev Card
                        </div>
                        
                        <div 
                          className="glass-card" 
                          style={{
                            width: '320px',
                            height: '460px',
                            borderRadius: '24px',
                            background: 'linear-gradient(135deg, rgba(23, 23, 37, 0.95) 0%, rgba(10, 10, 15, 0.98) 100%)',
                            border: '3px solid var(--accent-purple)',
                            boxShadow: '0 0 30px rgba(139, 92, 246, 0.4), inset 0 0 20px rgba(139, 92, 246, 0.2)',
                            position: 'relative',
                            padding: '24px',
                            color: 'white',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            overflow: 'hidden'
                          }}
                        >
                          <div style={{ position: 'absolute', top: '-50px', left: '-50px', width: '150px', height: '150px', borderRadius: '50%', background: 'rgba(139, 92, 246, 0.15)', filter: 'blur(30px)', pointerEvents: 'none' }} />

                          <div style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '10px', textAlign: 'center', zIndex: 2 }}>
                            <span style={{ 
                              fontSize: '0.75rem', 
                              fontWeight: '900', 
                              textTransform: 'uppercase', 
                              letterSpacing: '1.5px', 
                              color: 'var(--accent-purple)',
                              textShadow: '0 0 10px rgba(139,92,246,0.6)'
                            }}>
                              {profile.aiAnalysis.persona}
                            </span>
                          </div>

                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '14px 0', zIndex: 2 }}>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                              <span style={{ fontSize: '3rem', fontWeight: '950', lineHeight: 1, background: 'linear-gradient(135deg, #a78bfa 0%, #8b5cf6 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                                {overall}
                              </span>
                              <span style={{ fontSize: '0.62rem', fontWeight: 'bold', color: 'rgba(255,255,255,0.6)', marginTop: '4px', textTransform: 'uppercase' }}>OVERALL</span>
                            </div>

                            <div style={{
                              position: 'relative',
                              width: '105px',
                              height: '105px',
                              borderRadius: '50%',
                              padding: '4px',
                              background: 'linear-gradient(135deg, #a78bfa 0%, #ef4444 100%)',
                              boxShadow: '0 0 15px rgba(139, 92, 246, 0.4)'
                            }}>
                              <img 
                                src={profile.avatarUrl} 
                                alt={profile.name} 
                                style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', background: 'var(--bg-primary)' }} 
                              />
                            </div>
                          </div>

                          <div style={{ textAlign: 'center', zIndex: 2 }}>
                            <h3 style={{ fontSize: '1.2rem', fontWeight: '900', margin: 0, letterSpacing: '0.5px' }}>{profile.name || profile.username}</h3>
                            <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.5)', fontWeight: '600' }}>@{profile.username}</span>
                          </div>

                          <div 
                            style={{ 
                              display: 'grid', 
                              gridTemplateColumns: 'repeat(3, 1fr)', 
                              gap: '12px 6px', 
                              background: 'rgba(255,255,255,0.03)', 
                              border: '1px solid rgba(255,255,255,0.05)', 
                              borderRadius: '16px', 
                              padding: '12px 8px', 
                              marginTop: '12px',
                              zIndex: 2 
                            }}
                          >
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                              <span style={{ fontSize: '1.05rem', fontWeight: '800', color: '#10b981' }}>{spd}</span>
                              <span style={{ fontSize: '0.62rem', fontWeight: 'bold', color: 'rgba(255,255,255,0.5)' }}>SPD</span>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                              <span style={{ fontSize: '1.05rem', fontWeight: '800', color: '#3b82f6' }}>{lan}</span>
                              <span style={{ fontSize: '0.62rem', fontWeight: 'bold', color: 'rgba(255,255,255,0.5)' }}>LAN</span>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                              <span style={{ fontSize: '1.05rem', fontWeight: '800', color: '#f59e0b' }}>{doc}</span>
                              <span style={{ fontSize: '0.62rem', fontWeight: 'bold', color: 'rgba(255,255,255,0.5)' }}>DOC</span>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                              <span style={{ fontSize: '1.05rem', fontWeight: '800', color: '#8b5cf6' }}>{crd}</span>
                              <span style={{ fontSize: '0.62rem', fontWeight: 'bold', color: 'rgba(255,255,255,0.5)' }}>CRD</span>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                              <span style={{ fontSize: '1.05rem', fontWeight: '800', color: '#ec4899' }}>{com}</span>
                              <span style={{ fontSize: '0.62rem', fontWeight: 'bold', color: 'rgba(255,255,255,0.5)' }}>COM</span>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                              <span style={{ fontSize: '1.05rem', fontWeight: '800', color: '#6366f1' }}>{prj}</span>
                              <span style={{ fontSize: '0.62rem', fontWeight: 'bold', color: 'rgba(255,255,255,0.5)' }}>PRJ</span>
                            </div>
                          </div>

                          <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '10px', marginTop: '10px', zIndex: 2 }}>
                            <span style={{ fontSize: '0.6rem', fontWeight: 'bold', background: 'rgba(139,92,246,0.2)', color: 'var(--accent-purple)', padding: '2px 8px', borderRadius: '4px', border: '1px solid rgba(139,92,246,0.3)' }}>
                              🏆 GRADE A
                            </span>
                            <span style={{ fontSize: '0.6rem', fontWeight: 'bold', background: 'rgba(239,68,68,0.15)', color: '#ef4444', padding: '2px 8px', borderRadius: '4px', border: '1px solid rgba(239,68,68,0.3)' }}>
                              🔥 ACTIVE
                            </span>
                          </div>

                        </div>
                      </div>

                      {/* Right: Career Matcher */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        
                        {/* Salary Estimator Widget */}
                        <div className="glass-card" style={{ padding: '20px', position: 'relative', overflow: 'hidden' }}>
                          <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '3px', background: 'linear-gradient(90deg, #10b981, #3b82f6)' }} />
                          <h4 style={{ fontSize: '0.78rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-secondary)', margin: '0 0 10px' }}>
                            AI Market Value Range (Estimated Salary)
                          </h4>
                          
                          <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
                            <span style={{ fontSize: '2.2rem', fontWeight: '950', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontFamily: 'monospace' }}>
                              {resumeData.estimatedSalary}
                            </span>
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 'bold' }}>/ year</span>
                          </div>
                          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: '6px 0 0' }}>
                            Estimation based on repository count, programming language difficulty, stargazers footprint, and code modularity.
                          </p>
                        </div>

                        {/* Top Companies Match Progress Rings */}
                        <div className="glass-card" style={{ padding: '20px' }}>
                          <h4 style={{ fontSize: '0.78rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-secondary)', margin: '0 0 14px' }}>
                            FAANG & Tier-1 Match Forecast
                          </h4>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', fontWeight: 'bold' }}>
                                <span style={{ color: 'var(--text-primary)' }}>Google (Systems / Go / Python)</span>
                                <span style={{ color: 'var(--accent-purple)' }}>{resumeData.companyMatch?.Google || 70}%</span>
                              </div>
                              <div style={{ width: '100%', height: '6px', background: 'var(--bg-tertiary)', borderRadius: '4px', overflow: 'hidden' }}>
                                <div style={{ width: `${resumeData.companyMatch?.Google || 70}%`, height: '100%', background: 'var(--accent-purple)', borderRadius: '4px' }} />
                              </div>
                            </div>
                            
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', fontWeight: 'bold' }}>
                                <span style={{ color: 'var(--text-primary)' }}>Netflix (React / Node / Frontend)</span>
                                <span style={{ color: 'var(--accent-rose)' }}>{resumeData.companyMatch?.Netflix || 80}%</span>
                              </div>
                              <div style={{ width: '100%', height: '6px', background: 'var(--bg-tertiary)', borderRadius: '4px', overflow: 'hidden' }}>
                                <div style={{ width: `${resumeData.companyMatch?.Netflix || 80}%`, height: '100%', background: 'var(--accent-rose)', borderRadius: '4px' }} />
                              </div>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', fontWeight: 'bold' }}>
                                <span style={{ color: 'var(--text-primary)' }}>Meta (Web Architect / React / Scale)</span>
                                <span style={{ color: 'var(--accent-blue)' }}>{resumeData.companyMatch?.Meta || 75}%</span>
                              </div>
                              <div style={{ width: '100%', height: '6px', background: 'var(--bg-tertiary)', borderRadius: '4px', overflow: 'hidden' }}>
                                <div style={{ width: `${resumeData.companyMatch?.Meta || 75}%`, height: '100%', background: 'var(--accent-blue)', borderRadius: '4px' }} />
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Recruiter speech bubble pitch */}
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', background: 'rgba(139, 92, 246, 0.05)', border: '1px dashed rgba(139, 92, 246, 0.3)', padding: '16px', borderRadius: '16px' }}>
                          <span style={{ fontSize: '1.5rem', lineHeight: 1 }}>🗣️</span>
                          <div>
                            <h5 style={{ fontSize: '0.78rem', fontWeight: 'bold', margin: '0 0 4px', color: 'var(--accent-purple)', textTransform: 'uppercase' }}>AI Recruiter Pitch</h5>
                            <p style={{ fontSize: '0.78rem', color: 'var(--text-primary)', margin: 0, fontStyle: 'italic', lineHeight: '1.35rem' }}>
                              "{resumeData.careerPitch}"
                            </p>
                          </div>
                        </div>

                      </div>
                    </div>
                  );
                })()}

              </div>
            )}

            {/* PRE-EXISTING README OR SUBSEQUENT TAB CLOSE */}

          </div>
        </section>
      </div>
    </div>
  );
}

export default DashboardView;

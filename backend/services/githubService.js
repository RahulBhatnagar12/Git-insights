import dotenv from 'dotenv';
dotenv.config();

const GITHUB_BASE_URL = 'https://api.github.com';

/**
 * Helper function to perform fetch requests to GitHub API
 */
async function githubFetch(urlPath) {
  const headers = {
    'Accept': 'application/vnd.github.v3+json',
    'User-Agent': 'github-profile-analyzer-app'
  };

  if (process.env.GITHUB_TOKEN) {
    headers['Authorization'] = `token ${process.env.GITHUB_TOKEN}`;
  }

  const response = await fetch(`${GITHUB_BASE_URL}${urlPath}`, { headers });
  
  if (response.status === 404) {
    throw new Error('GitHub user not found');
  }
  
  if (!response.ok) {
    const errorBody = await response.text().catch(() => '');
    throw new Error(`GitHub API error (${response.status}): ${response.statusText}. ${errorBody}`);
  }
  
  return response.json();
}

/**
 * Fetches all relevant GitHub profile data for a user
 * @param {string} username 
 */
export async function fetchGitHubData(username) {
  const cleanUsername = username.trim();
  
  // 1. Fetch User Profile Info
  const userProfile = await githubFetch(`/users/${cleanUsername}`);

  // 2. Fetch User Repositories (up to 100)
  const repos = await githubFetch(`/users/${cleanUsername}/repos?per_page=100&sort=updated`);

  // 3. Fetch User Events / Recent Activity
  let events = [];
  try {
    events = await githubFetch(`/users/${cleanUsername}/events?per_page=30`);
  } catch (error) {
    console.warn('Failed to fetch user events (falling back to empty list):', error.message);
  }

  // 4. Calculate Stats
  let starsCount = 0;
  let forksCount = 0;
  const languages = {};
  
  const allRepos = repos.map(repo => {
    starsCount += repo.stargazers_count;
    forksCount += repo.forks_count;
    
    if (repo.language) {
      // Aggregate language distribution weighted by repo size (KB)
      languages[repo.language] = (languages[repo.language] || 0) + (repo.size || 1);
    }
    
    return {
      name: repo.name,
      description: repo.description || '',
      htmlUrl: repo.html_url,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      language: repo.language || 'Unknown',
      size: repo.size
    };
  });

  // Sort repos by stars to get top 5
  const topRepos = [...allRepos]
    .sort((a, b) => b.stars - a.stars)
    .slice(0, 5)
    .map(({ name, description, htmlUrl, stars, forks, language }) => ({
      name,
      description,
      htmlUrl,
      stars,
      forks,
      language
    }));

  // Process recent activity events
  const recentActivity = events
    .slice(0, 15)
    .map(event => {
      let repoName = event.repo ? event.repo.name : 'Unknown';
      let details = {};

      if (event.type === 'PushEvent' && event.payload && event.payload.commits) {
        details = {
          commitsCount: event.payload.commits.length,
          latestCommitMessage: event.payload.commits[0] ? event.payload.commits[0].message : ''
        };
      } else if (event.type === 'PullRequestEvent' && event.payload && event.payload.pull_request) {
        details = {
          action: event.payload.action,
          title: event.payload.pull_request.title,
          merged: event.payload.pull_request.merged || false
        };
      } else if (event.type === 'IssuesEvent' && event.payload && event.payload.issue) {
        details = {
          action: event.payload.action,
          title: event.payload.issue.title
        };
      }

      return {
        type: event.type,
        repoName,
        createdAt: new Date(event.created_at),
        details
      };
    });

  return {
    username: userProfile.login,
    avatarUrl: userProfile.avatar_url,
    name: userProfile.name || userProfile.login,
    bio: userProfile.bio || '',
    location: userProfile.location || '',
    company: userProfile.company || '',
    blog: userProfile.blog || '',
    twitterUsername: userProfile.twitter_username || '',
    publicRepos: userProfile.public_repos,
    followers: userProfile.followers,
    following: userProfile.following,
    githubCreatedAt: new Date(userProfile.created_at),
    starsCount,
    forksCount,
    languages,
    topRepos,
    recentActivity
  };
}

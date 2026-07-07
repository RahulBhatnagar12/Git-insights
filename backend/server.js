import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import Profile from './models/Profile.js';
import { fetchGitHubData } from './services/githubService.js';
import { analyzeProfile, compareProfiles, generateResumeData } from './services/geminiService.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/github-profile-analyzer';

// Cache expiration: 24 hours
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(MONGODB_URI)
  .then(() => console.log('Successfully connected to MongoDB.'))
  .catch(err => {
    console.error('MongoDB connection error:', err.message);
    console.log('Ensure MongoDB is running locally. Continuing server boot...');
  });

/**
 * Helper to fetch, analyze, and save a profile (cache-first)
 * @param {string} username 
 * @param {boolean} forceRefresh - If true, bypasses the cache
 */
async function resolveProfile(username, forceRefresh = false) {
  const cleanUsername = username.trim().toLowerCase();
  
  if (!cleanUsername) {
    throw new Error('Username cannot be empty');
  }

  // 1. Check cache first
  if (!forceRefresh) {
    const cachedProfile = await Profile.findOne({ username: cleanUsername });
    if (cachedProfile) {
      const isFresh = (Date.now() - new Date(cachedProfile.analyzedAt).getTime()) < CACHE_TTL_MS;
      if (isFresh) {
        console.log(`[Cache Hit] Serving cached profile for ${cleanUsername}`);
        return cachedProfile;
      }
      console.log(`[Cache Stale] Profile for ${cleanUsername} is older than 24 hours. Re-fetching...`);
    }
  }

  // 2. Fetch fresh GitHub data
  console.log(`[GitHub Fetch] Fetching live data for ${cleanUsername}`);
  const githubData = await fetchGitHubData(cleanUsername);

  // 3. Generate AI Profile Analysis
  console.log(`[Gemini AI] Analyzing profile for ${cleanUsername}`);
  const aiAnalysis = await analyzeProfile(githubData);

  // 4. Save/Update in DB
  const profilePayload = {
    ...githubData,
    aiAnalysis,
    analyzedAt: new Date()
  };

  const updatedProfile = await Profile.findOneAndUpdate(
    { username: cleanUsername },
    profilePayload,
    { new: true, upsert: true }
  );

  console.log(`[Cache Write] Successfully cached profile for ${cleanUsername}`);
  return updatedProfile;
}

// Routes

// 1. Get/Analyze GitHub profile
app.get('/api/analyze/:username', async (req, res) => {
  const { username } = req.params;
  const forceRefresh = req.query.refresh === 'true';

  try {
    const profile = await resolveProfile(username, forceRefresh);
    res.json(profile);
  } catch (error) {
    console.error(`Error in /api/analyze/${username}:`, error.message);
    if (error.message.includes('not found')) {
      return res.status(404).json({ error: 'GitHub user not found' });
    }
    res.status(500).json({ error: error.message || 'An error occurred during analysis' });
  }
});

// 2. Get recently analyzed profiles
app.get('/api/history', async (req, res) => {
  try {
    const history = await Profile.find({})
      .sort({ analyzedAt: -1 })
      .limit(10)
      .select('username name avatarUrl aiAnalysis.persona analyzedAt');
    res.json(history);
  } catch (error) {
    console.error('Error fetching history:', error.message);
    res.status(500).json({ error: 'Failed to fetch analysis history' });
  }
});

// 2.5. Get developer leaderboard
app.get('/api/leaderboard', async (req, res) => {
  try {
    const developers = await Profile.find({})
      .select('username name avatarUrl publicRepos starsCount forksCount languages aiAnalysis.persona analyzedAt')
      .limit(50);
    res.json(developers);
  } catch (error) {
    console.error('Error fetching leaderboard:', error.message);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

// 3. Compare two profiles
app.post('/api/compare', async (req, res) => {
  const { userA, userB } = req.body;

  if (!userA || !userB) {
    return res.status(400).json({ error: 'Two usernames (userA and userB) are required' });
  }

  try {
    console.log(`[Compare] Starting comparison between ${userA} and ${userB}`);
    
    // Resolve both profiles concurrently
    const [profileA, profileB] = await Promise.all([
      resolveProfile(userA),
      resolveProfile(userB)
    ]);

    // Generate comparison narrative
    console.log(`[Compare] Generating AI comparison between ${userA} and ${userB}`);
    const comparison = await compareProfiles(profileA, profileB);

    res.json({
      profileA,
      profileB,
      comparison
    });
  } catch (error) {
    console.error(`Error comparing profiles ${userA} vs ${userB}:`, error.message);
    if (error.message.includes('not found')) {
      return res.status(404).json({ error: `One or both profiles could not be found: ${error.message}` });
    }
    res.status(500).json({ error: error.message || 'An error occurred during profile comparison' });
  }
});

// 3.5. Generate AI Resume & Portfolio Data
app.get('/api/resume/:username', async (req, res) => {
  const { username } = req.params;
  try {
    const profile = await resolveProfile(username);
    const resumeData = await generateResumeData(profile);
    res.json({
      profile,
      resume: resumeData
    });
  } catch (error) {
    console.error(`Error in /api/resume/${username}:`, error.message);
    res.status(500).json({ error: error.message || 'Failed to generate resume' });
  }
});

// 4. API Health Check / MongoDB Status
app.get('/api/health', (req, res) => {
  const dbStatus = mongoose.connection.readyState;
  const statuses = ['Disconnected', 'Connected', 'Connecting', 'Disconnecting'];
  
  res.json({
    status: 'Running',
    database: statuses[dbStatus] || 'Unknown',
    timestamp: new Date()
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🚀 GitInsight API Server running on port ${PORT}`);
  console.log(`🔗 Health check available at: http://localhost:${PORT}/api/health`);
  console.log(`====================================================`);
});

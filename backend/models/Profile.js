import mongoose from 'mongoose';

const repoSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  htmlUrl: { type: String, required: true },
  stars: { type: Number, default: 0 },
  forks: { type: Number, default: 0 },
  language: String
});

const activitySchema = new mongoose.Schema({
  type: String,
  repoName: String,
  createdAt: Date,
  details: mongoose.Schema.Types.Mixed
});

const aiAnalysisSchema = new mongoose.Schema({
  persona: { type: String, required: true },
  personaDescription: { type: String, required: true },
  strengths: [String],
  roast: { type: String, required: true },
  recommendations: [String],
  readmeSuggestion: String,
  matchPercentage: {
    frontend: { type: Number, default: 0 },
    backend: { type: Number, default: 0 },
    devops: { type: Number, default: 0 },
    dataScience: { type: Number, default: 0 }
  }
});

const profileSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  avatarUrl: String,
  name: String,
  bio: String,
  location: String,
  company: String,
  blog: String,
  twitterUsername: String,
  publicRepos: Number,
  followers: Number,
  following: Number,
  githubCreatedAt: Date,
  starsCount: { type: Number, default: 0 },
  forksCount: { type: Number, default: 0 },
  languages: { type: mongoose.Schema.Types.Mixed, default: {} },
  topRepos: [repoSchema],
  recentActivity: [activitySchema],
  aiAnalysis: aiAnalysisSchema,
  analyzedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

const Profile = mongoose.model('Profile', profileSchema);

export default Profile;

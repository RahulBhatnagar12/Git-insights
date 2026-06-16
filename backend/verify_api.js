import { fetchGitHubData } from './services/githubService.js';
import { analyzeProfile } from './services/geminiService.js';

async function runDiagnostics() {
  console.log('====================================================');
  console.log('🔍 Running GitInsight Diagnostic Test...');
  console.log('====================================================');
  
  const testUser = 'octocat';
  console.log(`Step 1: Fetching live GitHub data for user "${testUser}"...`);
  
  try {
    const rawData = await fetchGitHubData(testUser);
    console.log('✅ GitHub data fetch succeeded!');
    console.log(` - Username: ${rawData.username}`);
    console.log(` - Public Repositories: ${rawData.publicRepos}`);
    console.log(` - Followers: ${rawData.followers}`);
    console.log(` - Core Languages Found: ${Object.keys(rawData.languages).join(', ') || 'None'}`);
    
    console.log('\nStep 2: Simulating Gemini AI profile analysis...');
    const aiAnalysis = await analyzeProfile(rawData);
    
    console.log('✅ AI Analysis generation succeeded!');
    console.log(` - Generated Persona: "${aiAnalysis.persona}"`);
    console.log(` - Persona Description: ${aiAnalysis.personaDescription}`);
    console.log(` - Top Strength: "${aiAnalysis.strengths[0]}"`);
    console.log(` - Skill Split: Frontend=${aiAnalysis.matchPercentage?.frontend}%, Backend=${aiAnalysis.matchPercentage?.backend}%`);
    console.log(' - Custom Roast Preview:');
    console.log(`   "${aiAnalysis.roast.slice(0, 120)}..."`);
    
    console.log('\n====================================================');
    console.log('🎉 Diagnostics Completed: Services are operational!');
    console.log('====================================================');
  } catch (error) {
    console.error('\n❌ Diagnostic Test Failed!');
    console.error('Reason:', error.message);
    console.log('\nEnsure your internet connection is active.');
    console.log('If you hit GitHub rate limits, configure GITHUB_TOKEN in your .env.');
    console.log('====================================================');
  }
}

runDiagnostics();

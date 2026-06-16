import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();

// Initialize the Gemini AI client if the key is available
let ai = null;
if (process.env.GEMINI_API_KEY) {
  try {
    ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    console.log('Gemini AI Client initialized successfully.');
  } catch (error) {
    console.error('Failed to initialize Gemini AI client:', error.message);
  }
} else {
  console.warn('GEMINI_API_KEY is missing in env. Falling back to Mock AI analysis.');
}

// JSON Schema for profile analysis output
const profileAnalysisSchema = {
  type: "OBJECT",
  properties: {
    persona: { type: "STRING" },
    personaDescription: { type: "STRING" },
    strengths: {
      type: "ARRAY",
      items: { type: "STRING" }
    },
    roast: { type: "STRING" },
    recommendations: {
      type: "ARRAY",
      items: { type: "STRING" }
    },
    readmeSuggestion: { type: "STRING" },
    matchPercentage: {
      type: "OBJECT",
      properties: {
        frontend: { type: "INTEGER" },
        backend: { type: "INTEGER" },
        devops: { type: "INTEGER" },
        dataScience: { type: "INTEGER" }
      },
      required: ["frontend", "backend", "devops", "dataScience"]
    }
  },
  required: ["persona", "personaDescription", "strengths", "roast", "recommendations", "readmeSuggestion", "matchPercentage"]
};

// JSON Schema for comparison output
const comparisonSchema = {
  type: "OBJECT",
  properties: {
    verdict: { type: "STRING" },
    narrative: { type: "STRING" },
    metricsComparison: {
      type: "OBJECT",
      properties: {
        frontendStrength: { type: "STRING" },
        backendStrength: { type: "STRING" },
        activityVolume: { type: "STRING" }
      },
      required: ["frontendStrength", "backendStrength", "activityVolume"]
    },
    funFact: { type: "STRING" }
  },
  required: ["verdict", "narrative", "metricsComparison", "funFact"]
};

/**
 * Generates an AI profile analysis for a GitHub user
 * @param {object} profileData - Raw compiled data from githubService
 */
export async function analyzeProfile(profileData) {
  if (!ai) {
    return generateMockAnalysis(profileData);
  }

  const prompt = `
    Analyze this GitHub profile data and return a developer personality profile.
    Be creative, insightful, and funny!
    
    User Profile:
    - Username: ${profileData.username}
    - Name: ${profileData.name}
    - Bio: ${profileData.bio}
    - Followers: ${profileData.followers}
    - Public Repos: ${profileData.publicRepos}
    - Total Stars: ${profileData.starsCount}
    - Total Forks: ${profileData.forksCount}
    
    Language Usage (weighted size bytes):
    ${JSON.stringify(profileData.languages, null, 2)}
    
    Top Repositories:
    ${JSON.stringify(profileData.topRepos, null, 2)}
    
    Recent Activities (last 15 events):
    ${JSON.stringify(profileData.recentActivity.slice(0, 10), null, 2)}
    
    Provide the analysis structured exactly matching the requested JSON schema:
    1. "persona": A creative 2-4 word developer archetype name (e.g. "React maximalist", "Terminal Cowboy", "Legacy Code Excavator", "Spaghetti Chef").
    2. "personaDescription": A 3-sentence summary analyzing their coding style and technology preferences.
    3. "strengths": 3 bullet points highlighting real achievements or strengths visible from their repositories and activity (e.g., active committer, high star count, good language diversity).
    4. "roast": A witty, sharp, but good-natured roast of their GitHub profile. Poke fun at their language choices, commit messages, repo naming, or bio. Keep it highly relevant to programmers.
    5. "recommendations": 3 practical steps they could take to grow as a developer based on their current profile.
    6. "readmeSuggestion": A catchy, styled Markdown snippet (3-5 lines) they can copy-paste into their GitHub profile README.
    7. "matchPercentage": Estimate their skillset percentage split across Front-End, Back-End, DevOps, and Data Science. The total should equal 100.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: profileAnalysisSchema,
        temperature: 1.0,
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error(`Gemini generation failed for ${profileData.username}:`, error.message);
    console.log('Falling back to mock analysis generator.');
    return generateMockAnalysis(profileData);
  }
}

/**
 * Compares two profiles and generates an AI comparison / battle report
 */
export async function compareProfiles(profileA, profileB) {
  if (!ai) {
    return generateMockComparison(profileA, profileB);
  }

  const prompt = `
    Conduct a "Developer Versus Battle" comparison report between these two programmers.
    
    Developer A:
    - Name/Username: ${profileA.name} (@${profileA.username})
    - Bio: ${profileA.bio}
    - Repos: ${profileA.publicRepos}, Stars: ${profileA.starsCount}, Followers: ${profileA.followers}
    - Top Languages: ${Object.keys(profileA.languages).slice(0, 3).join(', ')}
    - Persona: ${profileA.aiAnalysis.persona}
    
    Developer B:
    - Name/Username: ${profileB.name} (@${profileB.username})
    - Bio: ${profileB.bio}
    - Repos: ${profileB.publicRepos}, Stars: ${profileB.starsCount}, Followers: ${profileB.followers}
    - Top Languages: ${Object.keys(profileB.languages).slice(0, 3).join(', ')}
    - Persona: ${profileB.aiAnalysis.persona}

    Determine a winner based on stars, followers, profile description, and persona, and write a fun, narrative comparison report structured in JSON:
    1. "verdict": Who wins the face-off, e.g. "gaearon takes the victory by a landslide!"
    2. "narrative": A 3-sentence gaming-style battle log describing how the battle went down (e.g. Developer A's active commit streak clashes with Developer B's legendary star count).
    3. "metricsComparison": A structured object showing notes on:
       - "frontendStrength": Comparing their frontend skills.
       - "backendStrength": Comparing their backend/systems skills.
       - "activityVolume": Comparing their commit/activity volume.
    4. "funFact": A funny programming-related joke or comparison about the two.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: comparisonSchema,
        temperature: 0.9,
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error(`Gemini comparison failed:`, error.message);
    console.log('Falling back to mock comparison generator.');
    return generateMockComparison(profileA, profileB);
  }
}

/**
 * Fallback Mock Analysis Generator
 */
function generateMockAnalysis(profileData) {
  const primaryLang = Object.keys(profileData.languages)
    .sort((a, b) => profileData.languages[b] - profileData.languages[a])[0] || 'JavaScript';
  
  const personaList = [
    { name: "Code Speedrunner", desc: "You write code faster than compilation times. Tests? We test in production. Directly push to main is your default branch policy." },
    { name: "Stack Overflow Archeologist", desc: "You dig deep into ancient forums to solve modern CSS bugs. Your repository history is a museum of copy-pasted utility scripts." },
    { name: "Dependency Hoarder", desc: "If there is an npm package for it, you will install it. Your package.json is longer than your actual source code files." },
    { name: "Quiet Artisan", desc: "You craft perfect, pristine codebases with 100% test coverage that nobody else will ever read. An absolute minimalist who despises comments." }
  ];
  
  // Pick one persona pseudo-randomly based on username length
  const index = (profileData.username.length) % personaList.length;
  const picked = personaList[index];

  // Distribute skills based on language
  let frontend = 25, backend = 25, devops = 25, dataScience = 25;
  if (['JavaScript', 'TypeScript', 'HTML', 'CSS'].includes(primaryLang)) {
    frontend = 65; backend = 25; devops = 10; dataScience = 0;
  } else if (['Python', 'R', 'Julia'].includes(primaryLang)) {
    frontend = 5; backend = 20; devops = 15; dataScience = 60;
  } else if (['Go', 'Rust', 'Java', 'C++', 'PHP'].includes(primaryLang)) {
    frontend = 10; backend = 60; devops = 25; dataScience = 5;
  }

  return {
    persona: picked.name,
    personaDescription: `${profileData.name} is a dedicated ${primaryLang} practitioner. ${picked.desc}`,
    strengths: [
      `Prolific codebase volume: managing ${profileData.publicRepos} public repositories.`,
      `Respected community standing: followed by ${profileData.followers} active developers.`,
      `Committed to ${primaryLang} with a total repository footprint of ${(profileData.languages[primaryLang]/1000 || 0).toFixed(1)} MB.`
    ],
    roast: `Hey @${profileData.username}, your bio says you are "building the future", but looking at your repositories, you are mostly building 'test-repo-1', 'todo-app', and 'react-tutorial-v2'. With ${profileData.starsCount} stars, your codebase is safer from public scrutiny than a government server. Keep pushing!`,
    recommendations: [
      `Diversify your language palette; you are heavily locked into ${primaryLang}.`,
      "Write a readme description for your repositories; blank repos are the digital equivalent of unfurnished apartments.",
      "Engage in more collaborative open-source work to build pull-request and code-review habits."
    ],
    readmeSuggestion: `### Hello! I'm ${profileData.name || profileData.username} 👋\n\n- 💻 Specialized in **${primaryLang}** and related technologies.\n- 📊 Currently maintaining **${profileData.publicRepos}** public repositories on GitHub.\n- ⭐️ Received **${profileData.starsCount}** stargazers across projects.`,
    matchPercentage: { frontend, backend, devops, dataScience }
  };
}

/**
 * Fallback Mock Comparison Generator
 */
function generateMockComparison(profileA, profileB) {
  const winner = profileA.starsCount >= profileB.starsCount ? profileA : profileB;
  const runnerUp = winner === profileA ? profileB : profileA;

  return {
    verdict: `${winner.name} (@${winner.username}) takes the crown!`,
    narrative: `In a high-intensity hackathon faceoff, @${winner.username}'s repository army of ${winner.publicRepos} projects outshines @${runnerUp.username}'s codebase. @${winner.username} deployed a fully styled cloud solution before @${runnerUp.username} could finish writing their eslint configs.`,
    metricsComparison: {
      frontendStrength: `@${profileA.username} shows a strong grasp of client interfaces, while @${profileB.username} focuses more on functional scripts.`,
      backendStrength: `@${profileB.username} has heavier data payloads. @${profileA.username} favors modular templates.`,
      activityVolume: `@${winner.username} has a more dynamic commit cycle in recent weeks.`
    },
    funFact: `Between these two, there are ${profileA.publicRepos + profileB.publicRepos} repos, and yet they both probably still search Google for "how to center a div".`
  };
}

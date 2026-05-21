import { GoogleGenerativeAI } from '@google/generative-ai';

let genAI = null;

const envKey = import.meta.env.VITE_GEMINI_API_KEY;
const storedGeminiKey = localStorage.getItem('cricboard_gemini_api_key');
const activeKey = envKey || storedGeminiKey;

if (activeKey) {
  genAI = new GoogleGenerativeAI(activeKey);
}

export function initGemini(apiKey) {
  if (!apiKey) return;
  genAI = new GoogleGenerativeAI(apiKey);
  localStorage.setItem('cricboard_gemini_api_key', apiKey);
}

export async function generateContent(prompt, onChunk, onDone) {
  if (!genAI) {
    // Fallback simulation if no API key
    simulateGeneration(prompt, onChunk, onDone);
    return;
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const result = await model.generateContentStream(prompt);

    let fullText = '';
    for await (const chunk of result.stream) {
      const chunkText = chunk.text();
      fullText += chunkText;
      onChunk(fullText);
    }
    onDone(fullText);
  } catch (err) {
    console.error('Gemini API error:', err);
    simulateGeneration(prompt, onChunk, onDone);
  }
}

// Fallback simulation for demo/no-API-key mode
const FALLBACK_RESPONSES = {
  MEME: [
    '😂 Rohit dropped the catch and dropped MI\'s playoffs hopes in one go. Sir, the pitch report said "take catches", not "take L\'s" 💀🏏',
    '🤣 When you drop Dhoni\'s potential dismissal... the universe itself facepalmed. Rohit bhai, even the seagulls at Wankhede are disappointed. 🐦😭',
    '😭 Rohit: "I\'ll take that catch" | The ball: "No you won\'t" | Dhoni: 🧤👑 CSK fans watching: 🎉🎉🎉',
  ],
  PREDICTION: [
    '📊 CSK win probability ↑54% after drop. With Dhoni on 48* and 14 off 2 overs needed, expect a finish via boundary on ball 3 or 4 of over 19. CSK wins: 61% probability.',
    '🔮 Post-drop analysis: Dhoni\'s strike rate in death overs since 2019 = 178.4. CSK need 18 off 12. Model predicts: Dhoni finishes it with 2 sixes. Confidence: HIGH.',
    '📈 Win model update: Wankhede crowd energy correlates +12% for batting team in final 3 overs. CSK pressure index now at 8.7/10. Prediction: MI lose by 5+ runs.',
  ],
  STATS: [
    '📈 Dhoni: 48* off 22 — 218.2 SR in death. His average SR in last 5 overs since IPL 2020: 214.6. Only 3 batters in IPL history average 200+ SR in overs 17-20 with 25+ innings.',
    '🔢 This is Rohit\'s 4th drop catch in IPL 2025. Cost analysis: 34 extra runs conceded from dropped catches. MS Dhoni benefits from missed chances: 8 times this season.',
    '📊 Over 18 at Wankhede: Average batting SR this IPL = 167. Dhoni\'s career SR at this venue in death overs = 221.4. Ground suits his game perfectly.',
  ],
  HYPE: [
    '🔥🔥🔥 DHONI IS STILL STANDING!! 48 off 22 and RISING!! WANKHEDE IS ON FIRE!! THIS IS WHY WE NEVER STOP BELIEVING!! THALA FOR A REASON!!! 💛💛💛',
    '⚡ THE CATCH IS DROPPED!! THE UNIVERSE WANTS DHONI TO WIN!! WANKHEDE ERUPTS!! 50,000 HEARTS BEATING AS ONE!! THIS IS CSK MAGIC!! 🏆🦁',
    '🌊 YELLOW ARMY — YOUR MOMENT IS NOW!! THALA IS LOCKED IN!! THE STADIUM IS YOURS!! BELIEVE IN THE IMPOSSIBLE!! CSK UNTIL THE VERY LAST BALL!! 💛🔥',
  ],
};

function simulateGeneration(prompt, onChunk, onDone) {
  // Detect agent type from prompt
  let agentKey = 'MEME';
  if (prompt.includes('data-driven')) agentKey = 'PREDICTION';
  else if (prompt.includes('statistician')) agentKey = 'STATS';
  else if (prompt.includes('hype machine')) agentKey = 'HYPE';

  const responses = FALLBACK_RESPONSES[agentKey];
  const fullText = responses[Math.floor(Math.random() * responses.length)];

  let i = 0;
  const interval = setInterval(() => {
    i += Math.floor(Math.random() * 4) + 2;
    if (i >= fullText.length) {
      i = fullText.length;
      clearInterval(interval);
      onChunk(fullText);
      onDone(fullText);
    } else {
      onChunk(fullText.slice(0, i));
    }
  }, 30);
}

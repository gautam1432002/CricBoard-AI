// Agent definitions
export const AGENTS = {
  MEME: {
    id: 'MEME',
    name: 'Meme Agent',
    emoji: '🎭',
    color: 'meme',
    tagline: 'Witty cricket banter & viral moments',
    bgClass: 'bg-purple-500/10',
    borderClass: 'neon-border-meme',
    textClass: 'text-gradient-meme',
    solidColor: '#a855f7',
    triggers: ['wicket', 'drop_catch', 'last_over', 'crowd', 'drs_fail'],
  },
  PREDICTION: {
    id: 'PREDICTION',
    name: 'Prediction Agent',
    emoji: '📊',
    color: 'prediction',
    tagline: 'Data-backed live match predictions',
    bgClass: 'bg-blue-500/10',
    borderClass: 'neon-border-prediction',
    textClass: 'text-gradient-prediction',
    solidColor: '#3b82f6',
    triggers: ['win_probability', 'milestone', 'last_over', 'wicket', 'drs'],
  },
  STATS: {
    id: 'STATS',
    name: 'Stats Agent',
    emoji: '📈',
    color: 'stats',
    tagline: 'Deep-dive player analytics',
    bgClass: 'bg-green-500/10',
    borderClass: 'neon-border-stats',
    textClass: 'text-gradient-stats',
    solidColor: '#22c55e',
    triggers: ['milestone', 'wicket', 'fifty', 'century', 'economy'],
  },
  HYPE: {
    id: 'HYPE',
    name: 'Hype Agent',
    emoji: '🔥',
    color: 'hype',
    tagline: 'Fan energy & victory celebrations',
    bgClass: 'bg-orange-500/10',
    borderClass: 'neon-border-hype',
    textClass: 'text-gradient-hype',
    solidColor: '#f97316',
    triggers: ['crowd', 'win_probability', 'last_over', 'wicket', 'drop_catch'],
  },
};

// Predefined match events
export const MATCH_EVENTS = [
  {
    id: 'evt_1',
    type: ['drop_catch', 'win_probability', 'crowd'],
    icon: '🏏',
    title: 'Rohit drops a CATCH!',
    description: 'IPL 2025 — CSK vs MI, 18th over. Rohit drops a catch. Dhoni on 48* off 22 balls. CSK win probability jumps from 31% to 54%. Crowd goes wild at Wankhede.',
    teams: 'CSK vs MI',
    over: '18.2',
    priority: 'HIGH',
    agents: ['MEME', 'PREDICTION', 'HYPE'],
    color: '#f97316',
  },
  {
    id: 'evt_2',
    type: ['milestone', 'fifty'],
    icon: '⭐',
    title: 'Dhoni slams his FIFTY!',
    description: 'MS Dhoni reaches 50* off 28 balls with a stunning six over long-on. CSK need 18 off 12.',
    teams: 'CSK vs MI',
    over: '19.0',
    priority: 'HIGH',
    agents: ['STATS', 'HYPE', 'PREDICTION'],
    color: '#eab308',
  },
  {
    id: 'evt_3',
    type: ['wicket'],
    icon: '💥',
    title: 'WICKET! Bumrah strikes!',
    description: 'Jasprit Bumrah removes Ruturaj Gaikwad for 34. CSK 142/3 in 16.4 overs. Match on a knife edge.',
    teams: 'CSK vs MI',
    over: '16.4',
    priority: 'HIGH',
    agents: ['MEME', 'PREDICTION', 'STATS', 'HYPE'],
    color: '#ef4444',
  },
  {
    id: 'evt_4',
    type: ['drs', 'drs_fail'],
    icon: '📺',
    title: 'DRS Review — OUT!',
    description: 'KL Rahul reviews LBW decision. Ultra-edge confirms nick. DRS fails MI. Rohit furious on the balcony.',
    teams: 'CSK vs MI',
    over: '11.1',
    priority: 'MEDIUM',
    agents: ['MEME', 'PREDICTION'],
    color: '#a855f7',
  },
  {
    id: 'evt_5',
    type: ['last_over', 'win_probability'],
    icon: '⏱️',
    title: 'Last Over Drama!',
    description: 'CSK need 14 off the last over. Bumrah to bowl. Win probability: CSK 43%, MI 57%. Absolute thriller.',
    teams: 'CSK vs MI',
    over: '20.0',
    priority: 'HIGH',
    agents: ['MEME', 'PREDICTION', 'HYPE'],
    color: '#3b82f6',
  },
  {
    id: 'evt_6',
    type: ['economy', 'milestone'],
    icon: '🎯',
    title: 'Bumrah: 3 wickets in 3 balls!',
    description: 'Jasprit Bumrah becomes the first bowler to take a hat-trick in an IPL final. Economy: 3.5.',
    teams: 'CSK vs MI',
    over: '14.6',
    priority: 'HIGH',
    agents: ['STATS', 'HYPE', 'MEME'],
    color: '#22c55e',
  },
  {
    id: 'evt_7',
    type: ['crowd'],
    icon: '🏟️',
    title: 'Wankhede erupts!',
    description: 'Dhoni walks out to bat. Wankhede stadium erupts — 50,000 fans on their feet. Decibel level breaks records.',
    teams: 'CSK vs MI',
    over: '15.0',
    priority: 'MEDIUM',
    agents: ['HYPE', 'MEME'],
    color: '#f97316',
  },
  {
    id: 'evt_8',
    type: ['win_probability', 'wicket'],
    icon: '📉',
    title: 'CSK collapse! 3 in 4 balls',
    description: 'CSK lose three quick wickets. Win probability crashes from 68% to 22% in two overs. Powerless batting.',
    teams: 'CSK vs MI',
    over: '17.4',
    priority: 'HIGH',
    agents: ['PREDICTION', 'STATS', 'MEME'],
    color: '#ef4444',
  },
  {
    id: 'evt_9',
    type: ['crowd', 'milestone'],
    icon: '6️⃣',
    title: 'Dhoni hits a MAXIMUM!',
    description: 'MS Dhoni launches Bumrah over mid-wicket for a massive six — his 200th IPL six! Crowd erupts. CSK need 6 off 6.',
    teams: 'CSK vs MI',
    over: '19.3',
    priority: 'HIGH',
    agents: ['HYPE', 'STATS', 'MEME'],
    color: '#eab308',
  },
  {
    id: 'evt_10',
    type: ['win_probability'],
    icon: '🏆',
    title: 'CSK WIN! Champions!',
    description: 'CSK win by 5 wickets with 2 balls to spare. MS Dhoni hits the winning boundary. IPL 2025 Champions! Wankhede in delirium!',
    teams: 'CSK vs MI',
    over: '19.4',
    priority: 'HIGH',
    agents: ['HYPE', 'MEME', 'STATS', 'PREDICTION'],
    color: '#eab308',
  },
];

/**
 * Map a live API event (from detectEvents) into a CricBoard match event card.
 * matchData = the normalized match object from cricketData.js
 */
let liveEventCounter = 1000;

export function liveEventToMatchEvent(liveEvt, matchData) {
  const { type, data } = liveEvt;
  const teams = matchData?.teams?.join(' vs ') || 'Live Match';
  const over = String(data?.overs ?? matchData?.currentOvers ?? '?');
  const venue = matchData?.venue || '';

  const configs = {
    wicket: {
      icon: '💥',
      title: `WICKET! ${matchData?.currentWickets || ''} down`,
      description: `${teams}: ${data.wickets} wickets down for ${data.runs} runs in ${data.overs} overs${venue ? ' at ' + venue : ''}. Crucial breakthrough!`,
      type: ['wicket'],
      agents: ['MEME', 'PREDICTION', 'STATS', 'HYPE'],
      priority: 'HIGH',
      color: '#ef4444',
    },
    milestone: {
      icon: '⭐',
      title: `${data.milestone} runs milestone!`,
      description: `${teams} cross the ${data.milestone}-run mark — ${data.runs}/${matchData?.currentWickets || '?'} in ${data.overs} overs${venue ? ' at ' + venue : ''}.`,
      type: ['milestone'],
      agents: ['STATS', 'HYPE', 'PREDICTION'],
      priority: data.milestone >= 150 ? 'HIGH' : 'MEDIUM',
      color: '#eab308',
    },
    big_over: {
      icon: '🚀',
      title: `Massive over! ${data.runs} runs!`,
      description: `${teams}: ${data.runs} runs off an over at ${data.overs} overs${venue ? ' at ' + venue : ''}. The batting team is on fire!`,
      type: ['win_probability', 'crowd'],
      agents: ['HYPE', 'MEME'],
      priority: 'MEDIUM',
      color: '#f97316',
    },
    last_over: {
      icon: '⏱️',
      title: 'Death overs begin!',
      description: `${teams}: Entering the death overs at ${data.overs} overs${venue ? ' at ' + venue : ''}. ${matchData?.target ? 'Need ' + Math.max(0, matchData.target - parseInt(matchData.currentRuns || 0)) + ' off last ' + (20 - Math.floor(parseFloat(data.overs))) + ' overs.' : ''}`,
      type: ['last_over', 'win_probability'],
      agents: ['MEME', 'PREDICTION', 'HYPE'],
      priority: 'HIGH',
      color: '#3b82f6',
    },
  };

  const cfg = configs[type] || configs.wicket;
  return {
    id: `live_evt_${liveEventCounter++}`,
    isLive: true,
    ...cfg,
    teams,
    over,
  };
}

// Gemini prompt templates per agent
export const PROMPT_TEMPLATES = {
  MEME: (event) => `You are a hilarious cricket meme creator for an IPL social media account with 2M followers.
Match Event: "${event.description}"
Teams: ${event.teams} | Over: ${event.over}
${event.liveMatchData ? `Live Match Context: Target is ${event.liveMatchData.target || 'N/A'}. Score is ${event.liveMatchData.currentRuns}/${event.liveMatchData.currentWickets}.` : ''}

Create ONE punchy, viral meme caption or tweet (max 280 chars). Use cricket slang, emojis, and current internet culture. Make it funny, relatable, and slightly spicy. No hashtags needed — just the raw caption.`,

  PREDICTION: (event) => `You are a data-driven cricket analyst AI for a live sports platform.
Match Event: "${event.description}"
Teams: ${event.teams} | Over: ${event.over}
${event.liveMatchData ? `Live Match Context: Target is ${event.liveMatchData.target || 'N/A'}. Score is ${event.liveMatchData.currentRuns}/${event.liveMatchData.currentWickets}. Run rate is ${event.liveMatchData.runRate || 'N/A'}.` : ''}

Provide a bold, specific match prediction post (max 300 chars). Include win probability, key factor, and decisive moment prediction. Be confident and data-driven. Use cricket analytics language.`,

  STATS: (event) => `You are a cricket statistician AI providing real-time match analytics.
Match Event: "${event.description}"
Teams: ${event.teams} | Over: ${event.over}
${event.liveMatchData ? `Live Match Context: Target is ${event.liveMatchData.target || 'N/A'}. Score is ${event.liveMatchData.currentRuns}/${event.liveMatchData.currentWickets}.` : ''}

Write a fascinating, detailed stat breakdown post (max 320 chars). Include specific numbers, historical comparisons, and milestones. Make cricket fans feel smarter. Cite specific records if relevant.`,

  HYPE: (event) => `You are the most passionate cricket hype machine for a fan community.
Match Event: "${event.description}"
Teams: ${event.teams} | Over: ${event.over}
${event.liveMatchData ? `Live Match Context: Target is ${event.liveMatchData.target || 'N/A'}. Score is ${event.liveMatchData.currentRuns}/${event.liveMatchData.currentWickets}.` : ''}

Write the most electric, motivational, crowd-energy post (max 280 chars). Pure adrenaline, fan emotion, and excitement. Make every fan feel the moment. Use caps, emojis, and raw passion.`,
};

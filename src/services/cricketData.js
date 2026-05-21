/**
 * cricketData.js — Live IPL score service via CricketData.org API
 * Free tier: 100 hits/day at https://cricketdata.org
 * 
 * Endpoints used:
 *   GET /matches?apikey=KEY&offset=0  → list current matches
 *   GET /match_info?apikey=KEY&id=ID  → scorecard for a specific match
 *   GET /currentMatches?apikey=KEY    → live matches only
 */

const BASE_URL = 'https://api.cricapi.com/v1';

let apiKey = import.meta.env.VITE_CRICKET_API_KEY || localStorage.getItem('cricboard_cricket_api_key') || '';
let pollInterval = null;
let subscribers = [];
let lastMatchData = null;
let lastEvents = [];

export function setCricketApiKey(key) {
  apiKey = key;
  if (key) {
    localStorage.setItem('cricboard_cricket_api_key', key);
  } else {
    localStorage.removeItem('cricboard_cricket_api_key');
  }
}

export function getCricketApiKey() {
  return apiKey;
}

/** Subscribe to live score updates */
export function subscribeLiveScore(callback) {
  subscribers.push(callback);
  // Immediately emit cached data if available
  if (lastMatchData) callback(lastMatchData);
  return () => {
    subscribers = subscribers.filter(s => s !== callback);
  };
}

function emit(data) {
  lastMatchData = data;
  subscribers.forEach(s => s(data));
}

/** Fetch live IPL matches from CricketData.org */
async function fetchLiveMatches() {
  if (!apiKey) return null;

  try {
    const res = await fetch(
      `${BASE_URL}/currentMatches?apikey=${apiKey}&offset=0`,
      { signal: AbortSignal.timeout(8000) }
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    if (json.status !== 'success') throw new Error(json.reason || 'API error');
    return json.data || [];
  } catch (err) {
    console.warn('[CricketData] fetchLiveMatches error:', err.message);
    return null;
  }
}

/** Find the best IPL match from list */
function findIPLMatch(matches) {
  if (!matches?.length) return null;

  // Priority: IPL/T20, currently live
  const live = matches.filter(m =>
    m.matchType === 't20' &&
    m.ms === 'live' &&
    (m.name?.toLowerCase().includes('ipl') ||
      m.name?.toLowerCase().includes('india') ||
      m.series_id?.toLowerCase?.()?.includes('ipl'))
  );
  if (live.length) return live[0];

  // Fallback: any live T20
  const anyLive = matches.filter(m => m.ms === 'live');
  if (anyLive.length) return anyLive[0];

  // Fallback: most recent
  return matches[0] || null;
}

/** Normalize raw API match into our app's format */
export function normalizeMatch(raw) {
  if (!raw) return null;

  // CricketData v1 match_info format
  const score = raw.score || [];
  const teams = raw.teams || [raw.t1, raw.t2].filter(Boolean);

  // Parse innings scores
  const inn1 = score[0] || {};
  const inn2 = score[1] || {};

  const team1 = teams[0] || 'Team A';
  const team2 = teams[1] || 'Team B';

  // Detect batting/fielding team
  const inn1IsTeam1 = inn1.inning?.includes(team1.split(' ')[0]) ?? true;
  const battingTeam = raw.tossChoice === 'bat'
    ? (raw.tossWinner === team1 ? team1 : team2)
    : (raw.tossWinner === team1 ? team2 : team1);

  // Latest innings score
  const latestInn = score[score.length - 1] || {};
  const [runsStr, wicketsStr] = (latestInn.r != null)
    ? [latestInn.r, latestInn.w]
    : ['—', '—'];

  return {
    id: raw.id,
    name: raw.name || 'IPL 2025',
    status: raw.status || '',
    matchType: raw.matchType || 't20',
    isLive: raw.ms === 'live',
    teams,
    team1,
    team2,
    score,
    inn1: {
      team: inn1.inning || team1,
      runs: inn1.r ?? '—',
      wickets: inn1.w ?? '—',
      overs: inn1.o ?? '—',
    },
    inn2: {
      team: inn2.inning || team2,
      runs: inn2.r ?? '—',
      wickets: inn2.w ?? '—',
      overs: inn2.o ?? '—',
    },
    currentRuns: latestInn.r ?? '—',
    currentWickets: latestInn.w ?? '—',
    currentOvers: latestInn.o ?? '—',
    target: score.length >= 2 ? (parseInt(score[0].r) + 1) : null,
    venue: raw.venue || 'Unknown Venue',
    dateTime: raw.dateTimeGMT || raw.date || '',
    lastUpdated: new Date(),
    raw,
  };
}

/** Detect new events compared to previous snapshot */
export function detectEvents(prev, curr) {
  if (!prev || !curr) return [];
  const events = [];

  const prevWkts = parseInt(prev.currentWickets) || 0;
  const currWkts = parseInt(curr.currentWickets) || 0;
  const prevRuns = parseInt(prev.currentRuns) || 0;
  const currRuns = parseInt(curr.currentRuns) || 0;
  const prevOvers = parseFloat(prev.currentOvers) || 0;
  const currOvers = parseFloat(curr.currentOvers) || 0;

  if (currWkts > prevWkts) {
    events.push({ type: 'wicket', data: { wickets: currWkts, runs: currRuns, overs: currOvers } });
  }

  if (currRuns > prevRuns) {
    const diff = currRuns - prevRuns;
    // Milestone detection
    [50, 100, 150, 200].forEach(milestone => {
      if (prevRuns < milestone && currRuns >= milestone) {
        events.push({ type: 'milestone', data: { milestone, runs: currRuns, overs: currOvers } });
      }
    });
    // Big over (12+ runs)
    if (diff >= 12 && Math.floor(currOvers) > Math.floor(prevOvers)) {
      events.push({ type: 'big_over', data: { runs: diff, overs: currOvers } });
    }
  }

  // Death overs (17-20)
  const prevOver = Math.floor(prevOvers);
  const currOver = Math.floor(currOvers);
  if (prevOver < 17 && currOver >= 17) {
    events.push({ type: 'last_over', data: { overs: currOvers } });
  }
  if (currOver === 20 && prevOver < 20) {
    events.push({ type: 'last_over', data: { overs: 20 } });
  }

  return events;
}

/** Start polling (every 30s on free tier to stay within 100/day limit) */
export function startPolling(intervalMs = 30000) {
  if (pollInterval) stopPolling();

  const poll = async () => {
    const matches = await fetchLiveMatches();
    if (!matches) {
      emit({ error: 'fetch_failed', lastMatchData });
      return;
    }

    const match = findIPLMatch(matches);
    const normalized = normalizeMatch(match);

    if (normalized) {
      const prevData = lastMatchData?.matchData;
      const newEvents = detectEvents(prevData, normalized);
      emit({ matchData: normalized, newEvents, allMatches: matches });
      lastEvents = newEvents;
    } else {
      emit({ matchData: null, newEvents: [], allMatches: matches, noMatch: true });
    }
  };

  poll(); // immediate first call
  pollInterval = setInterval(poll, intervalMs);
}

export function stopPolling() {
  if (pollInterval) {
    clearInterval(pollInterval);
    pollInterval = null;
  }
}

export function getLastEvents() {
  return lastEvents;
}

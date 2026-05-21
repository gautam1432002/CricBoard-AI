import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, TrendingUp, TrendingDown } from 'lucide-react';
import { MATCH_EVENTS } from '../data/constants';

const PRIORITY_COLORS = {
  HIGH: 'text-red-400 border-red-500/30 bg-red-500/10',
  MEDIUM: 'text-yellow-400 border-yellow-500/30 bg-yellow-500/10',
  LOW: 'text-green-400 border-green-500/30 bg-green-500/10',
};

// Animated score ticker — cycles through a mock live score narrative
const SCORE_FRAMES = [
  { cskRuns: 158, cskWkts: 3, cskOvers: 16.4, miRuns: 178, miWkts: 8, miOvers: 20.0, cskProb: 32, ball: '🔴 Bumrah bowls a yorker — dot ball! CSK need 21 off 20' },
  { cskRuns: 162, cskWkts: 3, cskOvers: 17.1, miRuns: 178, miWkts: 8, miOvers: 20.0, cskProb: 38, ball: '💥 FOUR! Dhoni drives through cover — elegant!' },
  { cskRuns: 162, cskWkts: 3, cskOvers: 17.2, miRuns: 178, miWkts: 8, miOvers: 20.0, cskProb: 38, ball: '⚡ Dot. CSK pressure rising — need 17 off 16' },
  { cskRuns: 168, cskWkts: 3, cskOvers: 17.4, miRuns: 178, miWkts: 8, miOvers: 20.0, cskProb: 44, ball: '🚀 SIX! Dhoni launches it over long-on!' },
  { cskRuns: 171, cskWkts: 3, cskOvers: 17.6, miRuns: 178, miWkts: 8, miOvers: 20.0, cskProb: 47, ball: '🏏 Three from last ball of 18th — 7 needed off 12' },
  { cskRuns: 174, cskWkts: 3, cskOvers: 18.2, miRuns: 178, miWkts: 8, miOvers: 20.0, cskProb: 51, ball: '💫 WIDE + boundary! Bumrah in trouble!' },
  { cskRuns: 178, cskWkts: 3, cskOvers: 18.5, miRuns: 178, miWkts: 8, miOvers: 20.0, cskProb: 56, ball: '🎯 Scores level — last ball to win it!' },
  { cskRuns: 186, cskWkts: 4, cskOvers: 19.2, miRuns: 178, miWkts: 8, miOvers: 20.0, cskProb: 78, ball: '🏆 SIX! Dhoni finishes in style — CSK WIN!' },
];

function AnimatedScoreTicker({ liveMatchData }) {
  const [frameIdx, setFrameIdx] = useState(0);
  const [prevProb, setPrevProb] = useState(null);
  const frame = SCORE_FRAMES[frameIdx];
  const probTrend = prevProb !== null
    ? (frame.cskProb > prevProb ? 'up' : frame.cskProb < prevProb ? 'down' : 'same')
    : 'same';

  useEffect(() => {
    const t = setInterval(() => {
      setFrameIdx(i => {
        setPrevProb(SCORE_FRAMES[i].cskProb);
        return (i + 1) % SCORE_FRAMES.length;
      });
    }, 3200);
    return () => clearInterval(t);
  }, []);

  // If we have live API data, prefer that
  const displayData = liveMatchData ? {
    cskRuns: liveMatchData.currentRuns || frame.cskRuns,
    cskWkts: liveMatchData.currentWickets || frame.cskWkts,
    cskOvers: liveMatchData.currentOvers || frame.cskOvers,
    miRuns: liveMatchData.inn1?.runs || frame.miRuns,
    miWkts: liveMatchData.inn1?.wickets || frame.miWkts,
    miOvers: liveMatchData.inn1?.overs || frame.miOvers,
    cskProb: frame.cskProb,
    ball: frame.ball,
  } : frame;

  const cskWinning = displayData.cskProb >= 50;

  return (
    <div className="glass rounded-xl overflow-hidden mb-4">
      {/* Score header */}
      <div className="flex items-center justify-between px-3 pt-2.5 pb-1">
        <div className="flex items-center gap-1.5">
          <div className="live-dot" style={{ width: 6, height: 6 }} />
          <span className="text-[9px] font-bold text-red-400 tracking-widest">LIVE SCORE</span>
        </div>
        <span className="text-[9px] text-slate-500 font-medium">IPL 2025 · Wankhede</span>
      </div>

      {/* Teams scores */}
      <div className="flex items-center justify-between px-3 py-2">
        {/* CSK */}
        <div className="text-center flex-1">
          <div className="text-[10px] font-bold mb-0.5" style={{ color: '#eab308' }}>CSK</div>
          <AnimatePresence mode="wait">
            <motion.div
              key={`csk-${displayData.cskRuns}`}
              initial={{ y: -8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 8, opacity: 0 }}
              className="text-lg font-black text-slate-900 leading-none"
            >
              {displayData.cskRuns}
              <span className="text-xs font-normal text-slate-500">/{displayData.cskWkts}</span>
            </motion.div>
          </AnimatePresence>
          <div className="text-[9px] text-slate-400 mt-0.5 font-medium">({displayData.cskOvers} ov)</div>
        </div>

        {/* Win probability */}
        <div className="flex flex-col items-center px-2">
          <div className="text-[9px] text-slate-500 mb-1">WIN%</div>
          <div className="relative w-10 h-10">
            <svg viewBox="0 0 36 36" className="w-10 h-10 -rotate-90">
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth="3" />
              <motion.circle
                cx="18" cy="18" r="15.9"
                fill="none"
                stroke={cskWinning ? '#eab308' : '#3b82f6'}
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray={`${displayData.cskProb} ${100 - displayData.cskProb}`}
                animate={{ strokeDasharray: `${displayData.cskProb} ${100 - displayData.cskProb}` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-[10px] font-black" style={{ color: cskWinning ? '#eab308' : '#60a5fa' }}>
                {displayData.cskProb}%
              </span>
            </div>
          </div>
          <div className="flex items-center gap-0.5 mt-0.5">
            {probTrend === 'up'
              ? <TrendingUp size={9} className="text-green-400" />
              : probTrend === 'down'
              ? <TrendingDown size={9} className="text-red-400" />
              : null}
          </div>
        </div>

        {/* MI */}
        <div className="text-center flex-1">
          <div className="text-[10px] font-bold mb-0.5 text-blue-600">MI</div>
          <div className="text-lg font-black text-slate-900 leading-none">
            {displayData.miRuns}
            <span className="text-xs font-normal text-slate-500">/{displayData.miWkts}</span>
          </div>
          <div className="text-[9px] text-slate-400 mt-0.5 font-medium">({displayData.miOvers} ov)</div>
        </div>
      </div>

      {/* Ball-by-ball ticker */}
      <div
        className="px-3 py-1.5 text-center overflow-hidden bg-slate-100"
        style={{ borderTop: '1px solid rgba(0,0,0,0.05)' }}
      >
        <AnimatePresence mode="wait">
          <motion.p
            key={`ball-${frameIdx}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.4 }}
            className="text-[10px] text-slate-600 font-semibold truncate"
          >
            {displayData.ball}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function EventSidebar({ onTriggerEvent, recentEvents, liveMatchData }) {
  const [activeId, setActiveId] = useState(null);

  const handleClick = (event) => {
    setActiveId(event.id);
    onTriggerEvent(event);
    setTimeout(() => setActiveId(null), 1000);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Sidebar header */}
      <div className="mb-3">
        <div className="flex items-center gap-2 mb-0.5">
          <div className="live-dot" />
          <span className="text-xs font-bold text-red-500 tracking-widest">LIVE FEED</span>
        </div>
        <h3 className="text-sm font-bold text-slate-800">Match Events</h3>
        <p className="text-[10px] text-slate-500 font-medium mt-0.5">IPL 2025 — CSK vs MI · Wankhede</p>
      </div>

      {/* Animated live score ticker */}
      <AnimatedScoreTicker liveMatchData={liveMatchData} />

      {/* Event feed label */}
      <div className="text-[10px] text-slate-500 font-semibold tracking-widest mb-2 uppercase flex items-center gap-2">
        <Zap size={10} className="text-yellow-400" />
        Click Event to Trigger AI
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 pr-1">
        {MATCH_EVENTS.map((event, idx) => (
          <motion.button
            key={event.id}
            onClick={() => handleClick(event)}
            className="w-full text-left rounded-xl p-3 transition-all duration-200 relative overflow-hidden"
            style={{
              background: activeId === event.id
                ? `${event.color}22`
                : 'rgba(255, 255, 255, 1)',
              border: `1px solid ${activeId === event.id ? event.color + '60' : '#e2e8f0'}`,
              boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
            }}
            whileHover={{
              scale: 1.01,
              backgroundColor: `${event.color}15`,
            }}
            whileTap={{ scale: 0.98 }}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.05 }}
          >
            {activeId === event.id && (
              <motion.div
                className="absolute inset-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0.3, 0] }}
                transition={{ duration: 0.8 }}
                style={{ background: `radial-gradient(circle at center, ${event.color}40, transparent)` }}
              />
            )}
            <div className="flex items-start gap-2">
              <span className="text-base flex-shrink-0">{event.icon}</span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-xs font-bold text-slate-900 truncate">
                    {event.title}
                  </span>
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full border flex-shrink-0 ${PRIORITY_COLORS[event.priority]}`}>
                    {event.priority}
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 leading-tight line-clamp-2">
                  {event.description}
                </p>
                <div className="flex items-center gap-2 mt-1.5">
                  <div className="flex gap-1">
                    {event.agents.map(a => (
                      <span key={a} className="text-[9px] px-1 rounded font-medium" style={{
                        background: 'rgba(0,0,0,0.05)',
                        color: '#475569',
                      }}>
                        {a === 'MEME' ? '🎭' : a === 'PREDICTION' ? '📊' : a === 'STATS' ? '📈' : '🔥'}
                      </span>
                    ))}
                  </div>
                  <span className="text-[9px] text-slate-400 font-medium ml-auto">Over {event.over}</span>
                </div>
              </div>
            </div>
            <motion.div
              className="absolute right-2 top-1/2 -translate-y-1/2"
              animate={{ x: activeId === event.id ? [0, 4, 0] : 0 }}
              transition={{ repeat: activeId === event.id ? 3 : 0, duration: 0.3 }}
            >
              <Zap size={12} className="text-slate-600" />
            </motion.div>
          </motion.button>
        ))}
      </div>

      {/* Recent activity */}
      {recentEvents.length > 0 && (
        <div className="mt-4 pt-4 border-t border-slate-200">
          <div className="text-[10px] text-slate-400 font-bold tracking-widest mb-2 uppercase">
            Recent Activity
          </div>
          <div className="space-y-1.5">
            <AnimatePresence>
              {recentEvents.slice(0, 3).map((e, i) => (
                <motion.div
                  key={`${e.id}_${i}`}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center gap-2 text-[10px] text-slate-600 font-medium"
                >
                  <span>{e.icon}</span>
                  <span className="truncate">{e.title}</span>
                  <span className="text-slate-400 ml-auto flex-shrink-0">
                    {e.agents.length} agents
                  </span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Key, Trash2, Zap, Activity, Wifi, WifiOff, RefreshCw, Play, Pause, Copy } from 'lucide-react';
import KanbanColumn from './components/KanbanColumn';
import EventSidebar from './components/EventSidebar';
import AgentLegend from './components/AgentLegend';
import ApiKeyModal from './components/ApiKeyModal';
import CricketApiModal from './components/CricketApiModal';
import LiveScoreCard from './components/LiveScoreCard';
import { useKanbanStore } from './hooks/useKanbanStore';
import { useLiveScore } from './hooks/useLiveScore';
import { MATCH_EVENTS, liveEventToMatchEvent } from './data/constants';
import { startPolling } from './services/cricketData';

// Floating particle background
function Particle({ style }) {
  return (
    <motion.div
      className="absolute w-1 h-1 rounded-full pointer-events-none"
      style={{ ...style, background: 'rgba(168,85,247,0.4)' }}
      animate={{ y: [0, -80, 0], opacity: [0, 0.8, 0], scale: [0, 1.5, 0] }}
      transition={{
        duration: Math.random() * 3 + 2,
        repeat: Infinity,
        delay: Math.random() * 4,
        ease: 'easeInOut',
      }}
    />
  );
}

function Toast({ message, type }) {
  const colors = {
    info: { bg: 'rgba(168,85,247,0.2)', border: 'rgba(168,85,247,0.4)', text: '#d8b4fe' },
    success: { bg: 'rgba(34,197,94,0.2)', border: 'rgba(34,197,94,0.4)', text: '#86efac' },
    live: { bg: 'rgba(239,68,68,0.2)', border: 'rgba(239,68,68,0.4)', text: '#fca5a5' },
    copy: { bg: 'rgba(34,197,94,0.2)', border: 'rgba(34,197,94,0.4)', text: '#86efac' },
  }[type] || { bg: 'rgba(168,85,247,0.2)', border: 'rgba(168,85,247,0.4)', text: '#d8b4fe' };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, x: '-50%' }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="fixed bottom-6 left-1/2 z-50 px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2"
      style={{
        background: colors.bg,
        border: `1px solid ${colors.border}`,
        color: colors.text,
        backdropFilter: 'blur(12px)',
        whiteSpace: 'nowrap',
      }}
    >
      <Zap size={14} />
      {message}
    </motion.div>
  );
}

// Match selector dropdown (when multiple matches available)
function MatchPicker({ matches, onSelect }) {
  const [open, setOpen] = useState(false);
  const matchList = matches || [];

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all"
        style={{
          background: 'rgba(34,197,94,0.1)',
          border: '1px solid rgba(34,197,94,0.3)',
          color: '#16a34a',
        }}
      >
        <span>🏏</span>
        Matches {matchList.length > 0 ? `(${matchList.length})` : '(0)'}
        <span className="ml-1">{open ? '▲' : '▼'}</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            className="absolute top-full mt-2 right-0 z-50 rounded-xl overflow-hidden min-w-[260px]"
            style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
            }}
          >
            {matchList.length > 0 ? matchList.map((m, i) => (
              <button
                key={m.id || i}
                onClick={() => { onSelect(m); setOpen(false); }}
                className="w-full text-left px-3 py-2.5 text-xs hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-0"
              >
                <div className="font-semibold text-slate-800 truncate">{m.name}</div>
                <div className="text-slate-500 text-[10px] mt-0.5 font-medium">{m.matchType?.toUpperCase()} · {m.status}</div>
              </button>
            )) : (
              <div className="px-3 py-3 text-xs text-slate-400 text-center">
                No live matches found
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Auto-demo cycling indicator
function AutoDemoBar({ currentIdx, total, isPlaying, onToggle }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-3 px-4 py-1.5"
      style={{
        background: 'rgba(168,85,247,0.06)',
        borderBottom: '1px solid rgba(168,85,247,0.15)',
      }}
    >
      <div className="flex items-center gap-2">
        <button
          onClick={onToggle}
          className="flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-lg transition-all"
          style={{
            background: isPlaying ? 'rgba(168,85,247,0.15)' : 'rgba(241,245,249,1)',
            border: '1px solid rgba(168,85,247,0.3)',
            color: '#9333ea',
          }}
        >
          {isPlaying ? <Pause size={9} /> : <Play size={9} />}
          {isPlaying ? 'DEMO MODE' : 'PAUSED'}
        </button>
        <span className="text-[10px] text-slate-600">
          Auto-cycling match events
        </span>
      </div>
      <div className="flex items-center gap-1 ml-auto">
        {Array.from({ length: total }).map((_, i) => (
          <motion.div
            key={i}
            className="h-1 rounded-full transition-all duration-300"
            style={{
              width: i === currentIdx ? 16 : 4,
              background: i === currentIdx
                ? '#a855f7'
                : i < currentIdx ? 'rgba(168,85,247,0.4)' : 'rgba(255,255,255,0.1)',
            }}
          />
        ))}
      </div>
    </motion.div>
  );
}

// Celebration banner for match-win events
function CelebrationBanner({ onDismiss }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85, y: -20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: -20 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      className="fixed top-24 left-1/2 z-50 -translate-x-1/2 px-8 py-5 rounded-2xl text-center"
      style={{
        background: 'linear-gradient(135deg, rgba(234,179,8,0.25), rgba(249,115,22,0.2))',
        border: '1px solid rgba(234,179,8,0.5)',
        boxShadow: '0 0 60px rgba(234,179,8,0.3), 0 20px 60px rgba(0,0,0,0.5)',
        backdropFilter: 'blur(16px)',
        minWidth: 280,
      }}
    >
      <motion.div
        animate={{ rotate: [0, -10, 10, -10, 10, 0] }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="text-4xl mb-2"
      >🏆</motion.div>
      <div className="text-xl font-black text-yellow-300 mb-1">CSK WINS!</div>
      <div className="text-sm text-yellow-200/70">IPL 2025 Champions</div>
      <div className="text-xs text-yellow-200/50 mt-1">🎉 Thala for a reason!</div>
      <button
        onClick={onDismiss}
        className="mt-3 text-[10px] text-yellow-400/60 hover:text-yellow-400 transition-colors underline"
      >
        Dismiss
      </button>
      {/* Confetti dots */}
      {[...Array(12)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1.5 h-1.5 rounded-full pointer-events-none"
          style={{
            background: ['#eab308','#f97316','#ef4444','#a855f7','#3b82f6','#22c55e'][i % 6],
            left: `${10 + (i * 7.5)}%`,
            top: '10%',
          }}
          animate={{
            y: [0, -60, 80],
            x: [(i % 2 === 0 ? 10 : -10), (i % 2 === 0 ? -15 : 15), 0],
            opacity: [1, 1, 0],
            rotate: [0, 180, 360],
          }}
          transition={{ duration: 1.5, delay: i * 0.08, repeat: Infinity, repeatDelay: 1 }}
        />
      ))}
    </motion.div>
  );
}

export default function App() {
  const { cards, triggerEvent, removeCard, clearAll, getColumnCards, regenerateCard } = useKanbanStore();
  const [showApiModal, setShowApiModal] = useState(false);
  const [showCricketModal, setShowCricketModal] = useState(false);
  const [recentEvents, setRecentEvents] = useState([]);
  const [toast, setToast] = useState(null);
  const [totalProcessed, setTotalProcessed] = useState(0);
  const [showCelebration, setShowCelebration] = useState(false);

  // Auto-demo cycling state
  const [demoPlaying, setDemoPlaying] = useState(true);
  const [demoIdx, setDemoIdx] = useState(0);
  const demoTimerRef = useRef(null);
  const demoStarted = useRef(false);

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type, key: Date.now() });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const handleLiveApiEvent = useCallback((liveEvt, matchData) => {
    const boardEvent = liveEventToMatchEvent(liveEvt, matchData);
    const eventWithLiveContext = { ...boardEvent, liveMatchData: matchData };
    triggerEvent(eventWithLiveContext);
    setRecentEvents(prev => [eventWithLiveContext, ...prev.slice(0, 9)]);
    setTotalProcessed(p => p + boardEvent.agents.length);
    showToast(`🔴 LIVE: ${boardEvent.title} — ${boardEvent.agents.length} agents triggered`, 'live');
  }, [triggerEvent, showToast]);

  const {
    matchData,
    allMatches,
    isLoading: scoreLoading,
    error: scoreError,
    lastRefresh,
    isConnected,
    connect: connectLive,
    manualRefresh,
  } = useLiveScore({ onLiveEvent: handleLiveApiEvent });

  const handleCricketConnect = useCallback((key, initialMatches) => {
    connectLive(key);
    showToast('📡 Connected to live cricket data!', 'success');
  }, [connectLive, showToast]);

  const handleEventTrigger = useCallback((event) => {
    const eventWithLiveContext = { ...event, liveMatchData: matchData };
    triggerEvent(eventWithLiveContext);
    setRecentEvents(prev => [eventWithLiveContext, ...prev.slice(0, 9)]);
    setTotalProcessed(p => p + event.agents.length);
    showToast(`⚡ ${event.agents.length} agents triggered — "${event.title}"`, 'info');
    // Trigger celebration for win event
    if (event.id === 'evt_10' || event.title?.toLowerCase().includes('win')) {
      setTimeout(() => setShowCelebration(true), 1200);
      setTimeout(() => setShowCelebration(false), 12000);
    }
  }, [triggerEvent, showToast, matchData]);

  const handleRegenerate = useCallback((card) => {
    if (regenerateCard) regenerateCard(card);
    showToast(`🔄 Re-generating ${card.agent.name} content...`, 'info');
  }, [regenerateCard, showToast]);

  // Auto-cycling demo: fires the next event every 8s
  const scheduleNextDemo = useCallback(() => {
    if (demoTimerRef.current) clearTimeout(demoTimerRef.current);
    demoTimerRef.current = setTimeout(() => {
      setDemoIdx(prev => {
        const next = (prev + 1) % MATCH_EVENTS.length;
        handleEventTrigger(MATCH_EVENTS[next]);
        return next;
      });
    }, 8000);
  }, [handleEventTrigger]);

  // Start auto-demo on mount (after a short delay)
  useEffect(() => {
    if (!demoStarted.current) {
      demoStarted.current = true;
      const t = setTimeout(() => {
        handleEventTrigger(MATCH_EVENTS[0]);
        setDemoIdx(0);
        if (demoPlaying) scheduleNextDemo();
      }, 1500);
      return () => clearTimeout(t);
    }
  }, []); // eslint-disable-line

  // Re-schedule when demoIdx changes and demo is playing
  useEffect(() => {
    if (demoPlaying && demoStarted.current) {
      scheduleNextDemo();
    }
    return () => {
      if (demoTimerRef.current) clearTimeout(demoTimerRef.current);
    };
  }, [demoIdx, demoPlaying, scheduleNextDemo]);

  const toggleDemo = useCallback(() => {
    setDemoPlaying(p => {
      if (p) {
        // Pause: clear timer
        if (demoTimerRef.current) clearTimeout(demoTimerRef.current);
      }
      return !p;
    });
  }, []);

  const handleDemoRun = useCallback(() => {
    const next = (demoIdx + 1) % MATCH_EVENTS.length;
    handleEventTrigger(MATCH_EVENTS[next]);
    setDemoIdx(next);
  }, [demoIdx, handleEventTrigger]);

  const todoCards = getColumnCards('TODO');
  const processingCards = getColumnCards('PROCESSING');
  const postedCards = getColumnCards('POSTED');

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none" style={{
        backgroundImage:
          'radial-gradient(ellipse at 20% 20%, rgba(168,85,247,0.06) 0%, transparent 50%), radial-gradient(ellipse at 80% 80%, rgba(59,130,246,0.06) 0%, transparent 50%)',
      }} />
      <div className="fixed inset-0 pointer-events-none" style={{
        backgroundImage:
          'linear-gradient(rgba(26,37,64,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(26,37,64,0.3) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
      }} />
      {[...Array(8)].map((_, i) => (
        <Particle key={i} style={{ left: `${10 + i * 12}%`, top: `${20 + (i % 3) * 25}%` }} />
      ))}

      {/* ─── HEADER ─── */}
      <header className="relative z-50 flex-shrink-0 bg-white shadow-sm border-b border-slate-200">
        <div className="px-6 py-3 flex items-center justify-between gap-6">
          {/* Logo */}
          <div className="flex items-center gap-3 flex-shrink-0">
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
              className="text-2xl select-none"
            >🏏</motion.div>
            <div>
              <h1 className="text-xl font-black tracking-tight text-gradient-title">CricBoard AI</h1>
            </div>
          </div>

          {/* Center: Live Score Banner */}
          <div className="hidden md:flex flex-1 justify-center glass-card py-1.5 px-4 shadow-sm border border-slate-100 rounded-2xl mx-4">
            <LiveScoreCard
              matchData={matchData}
              isLoading={scoreLoading}
              error={scoreError}
              isConnected={isConnected}
              onRefresh={manualRefresh}
              onSetupApi={() => setShowCricketModal(true)}
            />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 flex-wrap justify-end">
            {/* Matches Dropdown */}
            <MatchPicker matches={allMatches} onSelect={() => {}} />

            <motion.button
              onClick={handleDemoRun}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all"
              style={{
                background: 'linear-gradient(135deg, rgba(249,115,22,0.2), rgba(234,179,8,0.2))',
                border: '1px solid rgba(249,115,22,0.4)',
                color: '#fdba74',
              }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              <Zap size={13} />
              Next Event
            </motion.button>

            <button
              onClick={() => setShowApiModal(true)}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all hover:bg-slate-50"
              style={{
                border: '1px solid #cbd5e1',
                color: '#64748b',
              }}
            >
              <Key size={13} />
              Gemini Key
            </button>

            {postedCards.length > 0 && (
              <button
                onClick={() => {
                  const text = postedCards
                    .filter(c => c.content)
                    .map(c => `[${c.agent.name}] ${c.content}`)
                    .join('\n\n---\n\n');
                  navigator.clipboard.writeText(text);
                  showToast(`📋 Copied ${postedCards.length} posts to clipboard!`, 'success');
                }}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all"
                style={{
                  background: 'rgba(34,197,94,0.1)',
                  border: '1px solid rgba(34,197,94,0.3)',
                  color: '#86efac',
                }}
              >
                <Copy size={13} />
                Copy All
              </button>
            )}

            {cards.length > 0 && (
              <button
                onClick={clearAll}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all"
                style={{
                  background: 'rgba(239,68,68,0.1)',
                  border: '1px solid rgba(239,68,68,0.3)',
                  color: '#fca5a5',
                }}
              >
                <Trash2 size={13} />
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Auto-demo bar */}
        <AutoDemoBar
          currentIdx={demoIdx}
          total={MATCH_EVENTS.length}
          isPlaying={demoPlaying}
          onToggle={toggleDemo}
        />

        {/* Agent legend bar */}
        <div className="px-6 py-2 flex items-center gap-4 overflow-x-auto bg-slate-50 border-b border-slate-200">
          <span className="text-[10px] text-slate-500 font-bold tracking-widest uppercase flex-shrink-0">
            Active Agents
          </span>
          <AgentLegend cards={cards} />
          <div className="ml-auto flex items-center gap-4 flex-shrink-0">
            {isConnected && (
              <span className="flex items-center gap-1.5 text-xs font-semibold text-green-600">
                <span className="live-dot scale-75" />
                Live Data Connected
              </span>
            )}
            <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
              <Activity size={12} className="text-blue-500" />
              <span>{totalProcessed} tasks generated</span>
            </div>
          </div>
        </div>
      </header>

      {/* ─── MAIN LAYOUT ─── */}
      <div className="flex-1 flex min-h-0 overflow-hidden relative z-10 bg-slate-100/50">
        {/* LEFT SIDEBAR */}
        <aside className="w-72 flex-shrink-0 flex flex-col border-r border-slate-200 bg-white overflow-y-auto p-4">
          <EventSidebar
            onTriggerEvent={handleEventTrigger}
            recentEvents={recentEvents}
            liveMatchData={matchData}
          />
        </aside>

        {/* CENTER: Kanban Board */}
        <main className="flex-1 flex gap-4 p-4 overflow-x-auto min-w-0">
          {['TODO', 'PROCESSING', 'POSTED'].map(status => (
            <div
              key={status}
              className="flex-1 min-w-56 flex flex-col glass rounded-xl p-3"
              style={{ minWidth: '220px', maxWidth: '420px' }}
            >
              <KanbanColumn
                status={status}
                cards={
                  status === 'TODO' ? todoCards
                    : status === 'PROCESSING' ? processingCards
                    : postedCards
                }
                onRemoveCard={removeCard}
                onRegenerate={handleRegenerate}
              />
            </div>
          ))}
        </main>
      </div>

      {/* FOOTER */}
      <footer className="relative z-10 px-6 py-2 flex items-center justify-between text-xs font-medium text-slate-500 flex-shrink-0 bg-white border-t border-slate-200">
        <span>CricBoard AI — Powered by Gemini · CricketData.org · IPL 2025</span>
        <span>🏏 Thala for a reason</span>
      </footer>

      {/* MODALS */}
      <AnimatePresence>
        {showApiModal && <ApiKeyModal onClose={() => setShowApiModal(false)} />}
      </AnimatePresence>
      <AnimatePresence>
        {showCricketModal && (
          <CricketApiModal
            onClose={() => setShowCricketModal(false)}
            onConnect={handleCricketConnect}
            currentKey=""
          />
        )}
      </AnimatePresence>

      {/* TOAST */}
      <AnimatePresence>
        {toast && <Toast key={toast.key} message={toast.message} type={toast.type} />}
      </AnimatePresence>

      {/* CELEBRATION BANNER */}
      <AnimatePresence>
        {showCelebration && (
          <CelebrationBanner onDismiss={() => setShowCelebration(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}

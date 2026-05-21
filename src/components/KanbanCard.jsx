import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Trash2, Copy, Share2, RotateCcw, ChevronDown, ChevronUp, Star, CheckCheck } from 'lucide-react';

const PRIORITY_CONFIG = {
  HIGH: { label: 'HIGH', class: 'badge-high', icon: '🔴' },
  MEDIUM: { label: 'MED', class: 'badge-medium', icon: '🟡' },
  LOW: { label: 'LOW', class: 'badge-low', icon: '🟢' },
};

const STATUS_CONFIG = {
  TODO: { label: 'TODO', color: 'text-yellow-400', dot: 'bg-yellow-400' },
  PROCESSING: { label: 'PROCESSING', color: 'text-blue-400', dot: 'bg-blue-400' },
  POSTED: { label: 'POSTED', color: 'text-green-400', dot: 'bg-green-400' },
};

function timeAgo(date) {
  if (!date) return '';
  const secs = Math.floor((Date.now() - date) / 1000);
  if (secs < 60) return `${secs}s ago`;
  const mins = Math.floor(secs / 60);
  return `${mins}m ago`;
}

export default function KanbanCard({ card, onRemove, onRegenerate }) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const agent = card.agent;
  const priority = PRIORITY_CONFIG[card.priority] || PRIORITY_CONFIG.MEDIUM;
  const statusCfg = STATUS_CONFIG[card.status];
  const isProcessing = card.status === 'PROCESSING';
  const isPosted = card.status === 'POSTED';

  const agentColorMap = {
    meme: { bg: 'rgba(168,85,247,0.08)', border: 'rgba(168,85,247,0.35)', accent: '#a855f7', glow: 'rgba(168,85,247,0.25)', ringColor: 'rgba(168,85,247,0.5)' },
    prediction: { bg: 'rgba(59,130,246,0.08)', border: 'rgba(59,130,246,0.35)', accent: '#3b82f6', glow: 'rgba(59,130,246,0.25)', ringColor: 'rgba(59,130,246,0.5)' },
    stats: { bg: 'rgba(34,197,94,0.08)', border: 'rgba(34,197,94,0.35)', accent: '#22c55e', glow: 'rgba(34,197,94,0.25)', ringColor: 'rgba(34,197,94,0.5)' },
    hype: { bg: 'rgba(249,115,22,0.08)', border: 'rgba(249,115,22,0.35)', accent: '#f97316', glow: 'rgba(249,115,22,0.25)', ringColor: 'rgba(249,115,22,0.5)' },
  };
  const colors = agentColorMap[agent.color] || agentColorMap.meme;

  const handleCopy = useCallback((e) => {
    e.stopPropagation();
    if (!card.content) return;
    navigator.clipboard.writeText(card.content).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [card.content]);

  const handleTweet = useCallback((e) => {
    e.stopPropagation();
    if (!card.content) return;
    const text = encodeURIComponent(card.content.slice(0, 260) + ' #IPL2025 #CricketAI');
    window.open(`https://twitter.com/intent/tweet?text=${text}`, '_blank');
  }, [card.content]);

  const handleRegenerate = useCallback((e) => {
    e.stopPropagation();
    if (onRegenerate) onRegenerate(card);
  }, [card, onRegenerate]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, x: -20 }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      className="relative rounded-xl overflow-hidden cursor-pointer select-none"
      style={{
        background: colors.bg,
        border: `1px solid ${isProcessing ? colors.ringColor : colors.border}`,
        boxShadow: isProcessing
          ? `0 0 0 1px ${colors.ringColor}, 0 0 24px ${colors.glow}, 0 4px 16px rgba(0,0,0,0.08)`
          : `0 2px 10px rgba(0,0,0,0.04)`,
        transition: 'box-shadow 0.3s ease, border-color 0.3s ease',
      }}
      onClick={() => setExpanded(e => !e)}
      whileHover={{ scale: 1.01, boxShadow: `0 0 28px ${colors.glow}, 0 4px 20px rgba(0,0,0,0.08)` }}
    >
      {/* Processing pulse ring animation */}
      {isProcessing && (
        <>
          <motion.div
            className="absolute inset-0 rounded-xl pointer-events-none"
            style={{ border: `1px solid ${colors.ringColor}` }}
            animate={{ opacity: [0.6, 0, 0.6] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <div className="absolute inset-0 processing-shimmer pointer-events-none" />
        </>
      )}

      {/* Top accent bar */}
      <div className="h-0.5 w-full" style={{ background: `linear-gradient(90deg, ${colors.accent}, transparent)` }} />

      <div className="p-3">
        {/* Header row */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex items-center gap-2 min-w-0">
            <motion.span
              className="text-lg flex-shrink-0"
              animate={isProcessing ? { rotate: [0, 10, -10, 0] } : {}}
              transition={{ duration: 1, repeat: Infinity }}
            >
              {agent.emoji}
            </motion.span>
            <div className="min-w-0">
              <p className="text-xs font-bold truncate" style={{ color: colors.accent }}>
                {agent.name}
              </p>
              <p className="text-xs text-slate-500 truncate">{card.eventTitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${priority.class}`}>
              {priority.icon} {priority.label}
            </span>
          </div>
        </div>

        {/* Status bar */}
        <div className="flex items-center gap-2 mb-2">
          <div className={`w-1.5 h-1.5 rounded-full ${statusCfg.dot} ${isProcessing ? 'animate-pulse' : ''}`} />
          <span className={`text-[10px] font-semibold font-mono ${statusCfg.color}`}>
            {isProcessing ? '⚡ GENERATING...' : statusCfg.label}
          </span>
          {isPosted && (
            <span className="ml-auto text-[10px] text-slate-500 flex items-center gap-1">
              <Clock size={9} />
              {timeAgo(card.postedAt)}
            </span>
          )}
        </div>

        {/* Content area */}
        <AnimatePresence>
          {(card.content || isProcessing) && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div
                className="text-xs leading-relaxed rounded-lg p-2.5 mt-1"
                style={{
                  background: 'rgba(255,255,255,0.7)',
                  border: '1px solid #e2e8f0',
                  color: '#334155',
                  maxHeight: expanded ? '200px' : '60px',
                  overflow: 'hidden',
                  transition: 'max-height 0.3s ease',
                  position: 'relative',
                }}
              >
                {card.content || (
                  <span className="text-slate-500 italic">Initializing AI generation...</span>
                )}
                {isProcessing && card.content && (
                  <span className="inline-block w-0.5 h-3 bg-purple-400 ml-0.5 animate-pulse" />
                )}
                {!expanded && card.content && card.content.length > 80 && (
                  <div
                    className="absolute bottom-0 left-0 right-0 h-6"
                    style={{ background: 'linear-gradient(transparent, rgba(255,255,255,0.9))' }}
                  />
                )}
              </div>
              {card.content && card.content.length > 80 && (
                <button
                  className="text-[10px] mt-1 opacity-50 hover:opacity-100 transition-opacity flex items-center gap-1"
                  style={{ color: colors.accent }}
                  onClick={(e) => { e.stopPropagation(); setExpanded(v => !v); }}
                >
                  {expanded ? <><ChevronUp size={10} /> Show less</> : <><ChevronDown size={10} /> Show more</>}
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer */}
        <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-200">
          <div className="flex items-center gap-1 text-[10px] text-slate-500 font-medium">
            <span>Over {card.over}</span>
            <span>·</span>
            <span>{card.teams}</span>
          </div>
          <div className="flex items-center gap-1">
            {/* Action buttons — only on POSTED */}
            {isPosted && card.content && (
              <>
                <motion.button
                  onClick={handleCopy}
                  className="p-1 rounded hover:bg-slate-100 transition-colors"
                  style={{ color: copied ? '#22c55e' : '#64748b' }}
                  title={copied ? 'Copied!' : 'Copy content'}
                  whileTap={{ scale: 0.85 }}
                >
                  {copied ? <CheckCheck size={10} /> : <Copy size={10} />}
                </motion.button>
                <motion.button
                  onClick={handleTweet}
                  className="p-1 rounded hover:bg-blue-500/20 text-slate-600 hover:text-blue-400 transition-colors"
                  title="Share as tweet"
                  whileTap={{ scale: 0.85 }}
                >
                  <Share2 size={10} />
                </motion.button>
                {onRegenerate && (
                  <motion.button
                    onClick={handleRegenerate}
                    className="p-1 rounded hover:bg-purple-500/20 text-slate-600 hover:text-purple-400 transition-colors"
                    title="Re-generate"
                    whileTap={{ scale: 0.85 }}
                  >
                    <RotateCcw size={10} />
                  </motion.button>
                )}
              </>
            )}
            <button
              onClick={(e) => { e.stopPropagation(); onRemove(card.id); }}
              className="p-1 rounded hover:bg-red-500/20 text-slate-600 hover:text-red-400 transition-colors"
            >
              <Trash2 size={10} />
            </button>
          </div>
        </div>
      </div>

      {/* Posted badge */}
      {isPosted && (
        <div
          className="absolute top-2 right-2 flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded-full"
          style={{ background: 'rgba(34,197,94,0.2)', color: '#86efac', border: '1px solid rgba(34,197,94,0.4)' }}
        >
          <Star size={8} fill="currentColor" /> LIVE
        </div>
      )}

      {/* Live indicator badge */}
      {card.isLive && (
        <div
          className="absolute top-2 left-2 flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded-full"
          style={{ background: 'rgba(239,68,68,0.2)', color: '#fca5a5', border: '1px solid rgba(239,68,68,0.4)' }}
        >
          <span className="live-dot" style={{ width: 5, height: 5 }} /> API
        </div>
      )}
    </motion.div>
  );
}

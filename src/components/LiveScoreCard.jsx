import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, AlertCircle } from 'lucide-react';

function ScoreDisplay({ matchData }) {
  const { inn1, inn2, team1, team2, target, status, isLive, name } = matchData;
  const hasSecondInnings = inn2.runs !== '—' && inn2.runs !== undefined;

  return (
    <div className="flex items-center gap-6">
      <div className="flex flex-col justify-center">
        <span className="text-[10px] text-slate-500 truncate max-w-[150px]">{name}</span>
        {isLive ? (
          <span className="flex items-center gap-1 text-[10px] font-bold text-red-500 uppercase mt-0.5 tracking-wider">
            <span className="live-dot scale-75" /> LIVE
          </span>
        ) : (
          <span className="text-[10px] text-slate-400 mt-0.5">Completed</span>
        )}
      </div>

      <div className="h-8 w-px bg-slate-200" />

      {/* Innings 1 */}
      <div className="flex flex-col items-end">
        <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wide">
          {inn1.team?.replace(' Innings', '') || team1}
        </span>
        <div className="flex items-baseline gap-1.5">
          <span className="text-xl font-black text-slate-900">
            {inn1.runs}<span className="text-sm font-semibold text-slate-400">/{inn1.wickets}</span>
          </span>
          <span className="text-xs text-slate-500 font-medium">({inn1.overs} ov)</span>
        </div>
      </div>

      <div className="text-slate-300 font-black italic px-2">VS</div>

      {/* Innings 2 or Live Status */}
      <div className="flex flex-col">
        {hasSecondInnings ? (
          <>
            <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wide">
              {inn2.team?.replace(' Innings', '') || team2}
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-black" style={{ color: isLive ? '#ea580c' : '#0f172a' }}>
                {inn2.runs}<span className="text-sm font-semibold text-slate-400">/{inn2.wickets}</span>
              </span>
              <span className="text-xs text-slate-500 font-medium">({inn2.overs} ov)</span>
            </div>
            {target && isLive && (
              <div className="text-[10px] text-slate-600 font-medium mt-1">
                Target: <span className="text-blue-600 font-bold">{target}</span> · Need <span className="text-orange-600 font-bold">{Math.max(0, target - parseInt(inn2.runs || 0))}</span> in <span className="text-purple-600 font-bold">{Math.max(0, (120 - Math.round(parseFloat(inn2.overs || 0) * 6)))}</span> balls
              </div>
            )}
          </>
        ) : (
          <div className="flex items-center h-full">
            <span className="text-xs font-semibold text-slate-500">{status}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default function LiveScoreCard({ matchData, isLoading, error, isConnected, onRefresh, onSetupApi }) {
  return (
    <div className="flex items-center h-full px-4">
      <AnimatePresence mode="wait">
        {isLoading && !matchData ? (
          <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="flex items-center gap-2">
            <motion.div className="w-4 h-4 rounded-full border-2 border-blue-500 border-t-transparent"
              animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }} />
            <span className="text-sm font-medium text-slate-600">Connecting live feed...</span>
          </motion.div>
        ) : error ? (
          <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="flex items-center gap-2">
            <AlertCircle size={16} className="text-red-500 flex-shrink-0" />
            <span className="text-sm font-medium text-red-500">{error}</span>
          </motion.div>
        ) : matchData ? (
          <motion.div key="data" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="flex items-center gap-6">
            <ScoreDisplay matchData={matchData} />
            
            {isConnected && (
              <button
                onClick={onRefresh}
                className="p-2 rounded-full hover:bg-slate-200/50 text-slate-400 hover:text-blue-600 transition-colors ml-2"
                title="Force refresh"
              >
                <motion.div
                  animate={isLoading ? { rotate: 360 } : {}}
                  transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                >
                  <RefreshCw size={14} />
                </motion.div>
              </button>
            )}
          </motion.div>
        ) : !isConnected ? (
          <motion.div key="setup" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="flex items-center gap-2">
            <span className="text-sm font-medium text-slate-500">Live API Offline</span>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

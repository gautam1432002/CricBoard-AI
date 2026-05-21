import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import KanbanCard from './KanbanCard';

const COLUMN_CONFIG = {
  TODO: {
    label: 'TODO',
    icon: '📋',
    headerClass: 'column-header-todo',
    countColor: 'text-yellow-400',
    emptyMsg: 'No pending tasks',
    emptyIcon: '💤',
    description: 'Waiting for agents to pick up',
  },
  PROCESSING: {
    label: 'PROCESSING',
    icon: '⚡',
    headerClass: 'column-header-processing',
    countColor: 'text-blue-400',
    emptyMsg: 'No active generations',
    emptyIcon: '🤖',
    description: 'AI agents generating content',
  },
  POSTED: {
    label: 'POSTED',
    icon: '✅',
    headerClass: 'column-header-posted',
    countColor: 'text-green-400',
    emptyMsg: 'No posts yet',
    emptyIcon: '🌟',
    description: 'Ready to publish',
  },
};

export default function KanbanColumn({ status, cards, onRemoveCard, onRegenerate }) {
  const config = COLUMN_CONFIG[status];

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Column Header */}
      <div className={`${config.headerClass} rounded-t-xl px-4 py-3 mb-3`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-base">{config.icon}</span>
            <div>
              <h2 className="text-sm font-bold text-slate-800 tracking-wider">
                {config.label}
              </h2>
              <p className="text-[10px] text-slate-500 font-medium">{config.description}</p>
            </div>
          </div>
          <motion.div
            key={cards.length}
            initial={{ scale: 1.4 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 400 }}
            className={`text-sm font-bold font-mono px-2 py-0.5 rounded-full ${config.countColor}`}
            style={{ background: 'rgba(255,255,255,0.8)', border: '1px solid currentColor', opacity: 0.9 }}
          >
            {cards.length}
          </motion.div>
        </div>

        {/* Processing indicator */}
        {status === 'PROCESSING' && cards.length > 0 && (
          <div className="mt-2 h-0.5 rounded-full overflow-hidden bg-blue-100">
            <motion.div
              className="h-full bg-blue-400"
              animate={{ x: ['-100%', '200%'] }}
              transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
            />
          </div>
        )}
      </div>

      {/* Cards container */}
      <div
        className="flex-1 overflow-y-auto space-y-3 pr-1"
        style={{ scrollbarWidth: 'thin' }}
      >
        <AnimatePresence mode="popLayout">
          {cards.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-12 text-center"
            >
              <span className="text-3xl mb-3 opacity-30 grayscale">{config.emptyIcon}</span>
              <p className="text-xs text-slate-400 font-medium">{config.emptyMsg}</p>
            </motion.div>
          ) : (
            cards.map(card => (
              <KanbanCard
                key={card.id}
                card={card}
                onRemove={onRemoveCard}
                onRegenerate={onRegenerate}
              />
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

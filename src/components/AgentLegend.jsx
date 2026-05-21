import React from 'react';
import { motion } from 'framer-motion';
import { AGENTS } from '../data/constants';

export default function AgentLegend({ cards }) {
  const agentStats = Object.values(AGENTS).map(agent => {
    const agentCards = cards.filter(c => c.agentId === agent.id);
    return {
      ...agent,
      total: agentCards.length,
      todo: agentCards.filter(c => c.status === 'TODO').length,
      processing: agentCards.filter(c => c.status === 'PROCESSING').length,
      posted: agentCards.filter(c => c.status === 'POSTED').length,
    };
  });

  const colorMap = {
    meme: '#a855f7',
    prediction: '#3b82f6',
    stats: '#22c55e',
    hype: '#f97316',
  };

  return (
    <div className="flex items-center gap-3 flex-wrap">
      {agentStats.map((agent, i) => {
        const color = colorMap[agent.color];
        return (
          <motion.div
            key={agent.id}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full"
            style={{
              background: `${color}10`,
              border: `1px solid ${color}30`,
            }}
          >
            <span className="text-sm">{agent.emoji}</span>
            <span className="text-xs font-semibold" style={{ color }}>
              {agent.name.replace(' Agent', '')}
            </span>
            {agent.total > 0 && (
              <div className="flex items-center gap-1">
                {agent.processing > 0 && (
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
                )}
                <span className="text-[10px] font-mono" style={{ color: `${color}99` }}>
                  {agent.total}
                </span>
              </div>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}

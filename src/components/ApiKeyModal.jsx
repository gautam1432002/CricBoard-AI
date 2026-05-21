import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Key, X, CheckCircle, AlertCircle } from 'lucide-react';
import { initGemini } from '../services/gemini';

export default function ApiKeyModal({ onClose }) {
  const [key, setKey] = useState('');
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const handleSave = () => {
    if (!key.trim()) {
      setError('Please enter a valid API key');
      return;
    }
    if (!key.startsWith('AI')) {
      setError('Gemini API keys typically start with "AI"');
    }
    initGemini(key.trim());
    setSaved(true);
    setTimeout(onClose, 1200);
  };

  const handleSkip = () => {
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)' }}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="w-full max-w-md rounded-2xl overflow-hidden"
        style={{
          background: '#0d1422',
          border: '1px solid rgba(168,85,247,0.3)',
          boxShadow: '0 0 60px rgba(168,85,247,0.15)',
        }}
      >
        {/* Header */}
        <div className="p-6 pb-4" style={{ background: 'linear-gradient(135deg, rgba(168,85,247,0.15), rgba(59,130,246,0.1))' }}>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl" style={{ background: 'rgba(168,85,247,0.2)' }}>
                <Key size={20} style={{ color: '#a855f7' }} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">Gemini API Key</h2>
                <p className="text-xs text-slate-400">Power CricBoard AI with real generation</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-white/10 text-slate-500 hover:text-white transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="p-6">
          <div className="mb-4 p-3 rounded-xl text-xs text-slate-400 leading-relaxed"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
            🔑 Without an API key, CricBoard runs in <strong className="text-purple-400">Demo Mode</strong> with
            pre-written responses. Add your{' '}
            <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer"
              className="text-blue-400 hover:text-blue-300 underline">
              Gemini API key
            </a>{' '}
            for live AI content generation.
          </div>

          <div className="mb-4">
            <label className="block text-xs font-semibold text-slate-400 mb-2">
              API Key
            </label>
            <input
              type="password"
              value={key}
              onChange={e => { setKey(e.target.value); setError(''); }}
              placeholder="AIza..."
              className="w-full px-3 py-2.5 rounded-xl text-sm text-white font-mono outline-none transition-all"
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: `1px solid ${error ? 'rgba(239,68,68,0.5)' : 'rgba(168,85,247,0.3)'}`,
              }}
              onKeyDown={e => e.key === 'Enter' && handleSave()}
            />
            {error && (
              <div className="flex items-center gap-1 mt-1.5 text-xs text-red-400">
                <AlertCircle size={11} /> {error}
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleSkip}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-slate-400 hover:text-white transition-colors"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
            >
              Skip — Demo Mode
            </button>
            <button
              onClick={handleSave}
              className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white transition-all"
              style={{
                background: saved
                  ? 'linear-gradient(135deg, #22c55e, #16a34a)'
                  : 'linear-gradient(135deg, #a855f7, #7c3aed)',
              }}
            >
              {saved ? (
                <span className="flex items-center justify-center gap-2">
                  <CheckCircle size={14} /> Saved!
                </span>
              ) : 'Save Key'}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

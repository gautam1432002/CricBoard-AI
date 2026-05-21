import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Wifi, X, ExternalLink, CheckCircle, AlertCircle, ChevronRight } from 'lucide-react';

export default function CricketApiModal({ onClose, onConnect, currentKey }) {
  const [key, setKey] = useState(currentKey || '');
  const [status, setStatus] = useState('idle'); // idle | testing | success | error
  const [errorMsg, setErrorMsg] = useState('');

  const testAndConnect = async () => {
    if (!key.trim()) {
      setErrorMsg('Please enter your API key');
      return;
    }
    setStatus('testing');
    setErrorMsg('');

    try {
      const res = await fetch(
        `https://api.cricapi.com/v1/currentMatches?apikey=${key.trim()}&offset=0`,
        { signal: AbortSignal.timeout(8000) }
      );
      const json = await res.json();
      if (json.status === 'success') {
        const matchCount = json.data?.length || 0;
        setStatus('success');
        setTimeout(() => {
          onConnect(key.trim(), json.data);
          onClose();
        }, 1000);
      } else {
        setStatus('error');
        setErrorMsg(json.reason || json.status || 'Invalid API key');
      }
    } catch (err) {
      setStatus('error');
      setErrorMsg('Network error — check your connection');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)' }}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="w-full max-w-md rounded-2xl overflow-hidden"
        style={{
          background: '#0d1422',
          border: '1px solid rgba(59,130,246,0.3)',
          boxShadow: '0 0 60px rgba(59,130,246,0.12)',
        }}
      >
        {/* Header */}
        <div className="p-6 pb-4"
          style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.15), rgba(168,85,247,0.08))' }}>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl" style={{ background: 'rgba(59,130,246,0.2)' }}>
                <Wifi size={20} style={{ color: '#3b82f6' }} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">Live Cricket API</h2>
                <p className="text-xs text-slate-400">Connect real IPL scores to CricBoard</p>
              </div>
            </div>
            <button onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-white/10 text-slate-500 hover:text-white transition-colors">
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* How it works */}
          <div className="mb-5 space-y-2">
            {[
              { step: '1', text: 'Get a free key at cricketdata.org (100 hits/day free)' },
              { step: '2', text: 'Paste it below — CricBoard polls every 30 seconds' },
              { step: '3', text: 'Live events auto-trigger AI agents on the board!' },
            ].map(({ step, text }) => (
              <div key={step} className="flex items-center gap-3 text-xs text-slate-400">
                <span className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 text-[10px] font-bold"
                  style={{ background: 'rgba(59,130,246,0.2)', color: '#60a5fa' }}>
                  {step}
                </span>
                {text}
              </div>
            ))}
          </div>

          {/* Key input */}
          <div className="mb-4">
            <label className="block text-xs font-semibold text-slate-400 mb-2">
              CricketData API Key
            </label>
            <input
              type="text"
              value={key}
              onChange={e => { setKey(e.target.value); setErrorMsg(''); setStatus('idle'); }}
              placeholder="Paste your API key here..."
              className="w-full px-3 py-2.5 rounded-xl text-sm text-white font-mono outline-none transition-all"
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: `1px solid ${
                  status === 'error' ? 'rgba(239,68,68,0.5)'
                  : status === 'success' ? 'rgba(34,197,94,0.5)'
                  : 'rgba(59,130,246,0.3)'
                }`,
              }}
              onKeyDown={e => e.key === 'Enter' && testAndConnect()}
            />
            {errorMsg && (
              <div className="flex items-center gap-1 mt-1.5 text-xs text-red-400">
                <AlertCircle size={11} /> {errorMsg}
              </div>
            )}
          </div>

          {/* Get key link */}
          <a
            href="https://cricketdata.org/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 mb-4 p-3 rounded-xl text-xs transition-all hover:opacity-80"
            style={{
              background: 'rgba(59,130,246,0.08)',
              border: '1px solid rgba(59,130,246,0.2)',
              color: '#93c5fd',
            }}
          >
            <ExternalLink size={12} />
            Get free API key at cricketdata.org
            <ChevronRight size={12} className="ml-auto" />
          </a>

          {/* Buttons */}
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-slate-400 hover:text-white transition-colors"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
            >
              Cancel
            </button>
            <button
              onClick={testAndConnect}
              disabled={status === 'testing' || status === 'success'}
              className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white transition-all flex items-center justify-center gap-2"
              style={{
                background: status === 'success'
                  ? 'linear-gradient(135deg, #22c55e, #16a34a)'
                  : 'linear-gradient(135deg, #3b82f6, #7c3aed)',
                opacity: status === 'testing' ? 0.7 : 1,
              }}
            >
              {status === 'testing' ? (
                <>
                  <motion.div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                    animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8 }} />
                  Testing...
                </>
              ) : status === 'success' ? (
                <><CheckCircle size={14} /> Connected!</>
              ) : (
                <><Wifi size={14} /> Connect Live</>
              )}
            </button>
          </div>

          {/* Demo note */}
          <p className="text-[10px] text-slate-600 text-center mt-3">
            Without a key, CricBoard uses simulated match events in Demo Mode
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}

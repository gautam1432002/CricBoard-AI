import { useState, useEffect, useCallback, useRef } from 'react';
import {
  subscribeLiveScore,
  startPolling,
  stopPolling,
  setCricketApiKey,
  getCricketApiKey,
} from '../services/cricketData';

export function useLiveScore({ onLiveEvent } = {}) {
  const [matchData, setMatchData] = useState(null);
  const [allMatches, setAllMatches] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastRefresh, setLastRefresh] = useState(null);
  const [apiKey, setApiKeyState] = useState(getCricketApiKey() || '');
  const [isConnected, setIsConnected] = useState(false);
  const onLiveEventRef = useRef(onLiveEvent);
  onLiveEventRef.current = onLiveEvent;

  const handleUpdate = useCallback((update) => {
    setIsLoading(false);
    if (update.error) {
      setError('Failed to fetch. Check API key or try again.');
      return;
    }
    setError(null);
    setLastRefresh(new Date());

    if (update.matchData) {
      setMatchData(update.matchData);
      setIsConnected(true);
    } else if (update.noMatch) {
      setIsConnected(true); // connected but no live match
    }

    if (update.allMatches) setAllMatches(update.allMatches);

    // Fire live event callbacks for detected events
    if (update.newEvents?.length && onLiveEventRef.current) {
      update.newEvents.forEach(evt => onLiveEventRef.current(evt, update.matchData));
    }
  }, []);

  const connect = useCallback((key) => {
    const resolvedKey = key || apiKey;
    if (!resolvedKey.trim()) return;
    setCricketApiKey(resolvedKey.trim());
    setApiKeyState(resolvedKey.trim());
    setIsLoading(true);
    setError(null);
    startPolling(30000); // 30s interval = ~48 hits/day well within free tier
  }, [apiKey]);

  const disconnect = useCallback(() => {
    stopPolling();
    setIsConnected(false);
    setMatchData(null);
  }, []);

  const manualRefresh = useCallback(() => {
    if (!getCricketApiKey()) return;
    setIsLoading(true);
    startPolling(30000); // restart poll which fires immediately
  }, []);

  useEffect(() => {
    const unsub = subscribeLiveScore(handleUpdate);
    const savedKey = getCricketApiKey();
    if (savedKey) {
      connect(savedKey);
    }
    return () => {
      unsub();
      stopPolling();
    };
  }, [handleUpdate, connect]);

  return {
    matchData,
    allMatches,
    isLoading,
    error,
    lastRefresh,
    isConnected,
    apiKey,
    setApiKey: setApiKeyState,
    connect,
    disconnect,
    manualRefresh,
  };
}

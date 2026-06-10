import { useState, useEffect, useRef, useCallback } from 'react';

const WORD_DURATION_MS = 2500; // default display time per sign

export function usePlayer(words) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timerRef = useRef(null);

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  // Auto-advance when playing
  useEffect(() => {
    if (!playing || !words.length) return;
    clearTimer();
    timerRef.current = setTimeout(() => {
      setIndex((i) => {
        if (i < words.length - 1) return i + 1;
        setPlaying(false);
        return i;
      });
    }, WORD_DURATION_MS);
    return clearTimer;
  }, [playing, index, words]);

  // Reset when words change
  useEffect(() => {
    setIndex(0);
    setPlaying(words.length > 0);
    clearTimer();
  }, [words]);

  const play = useCallback(() => setPlaying(true), []);
  const pause = useCallback(() => { setPlaying(false); clearTimer(); }, []);
  const prev = useCallback(() => { setIndex((i) => Math.max(0, i - 1)); clearTimer(); }, []);
  const next = useCallback(() => {
    setIndex((i) => {
      if (i < words.length - 1) return i + 1;
      return i;
    });
    clearTimer();
  }, [words]);
  const replay = useCallback(() => { setIndex(0); setPlaying(true); clearTimer(); }, []);

  return {
    index,
    playing,
    play,
    pause,
    next,
    prev,
    replay,
    setIndex,
  };
}

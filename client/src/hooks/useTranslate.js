import { useState, useCallback } from 'react';

export function useTranslate() {
  const [words, setWords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const translate = useCallback(async (phrase) => {
    if (!phrase.trim()) return;
    setLoading(true);
    setError(null);
    setWords([]);
    try {
      const res = await fetch(`/api/translate?phrase=${encodeURIComponent(phrase)}`);
      if (!res.ok) throw new Error(`Server error ${res.status}`);
      const data = await res.json();
      setWords(data.words || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  return { words, loading, error, translate };
}

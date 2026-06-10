import { useEffect, useState } from 'react';

const MAX_HISTORY = 20;
const LS_KEY = 'handspoken_history';

function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY) || '[]');
  } catch {
    return [];
  }
}

export function useWordHistory() {
  const [history, setHistory] = useState(loadHistory);

  const addPhrase = (phrase) => {
    setHistory((prev) => {
      const next = [phrase, ...prev.filter((p) => p !== phrase)].slice(0, MAX_HISTORY);
      try { localStorage.setItem(LS_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  };

  return { history, addPhrase };
}

export function WordHistory({ history, onSelect }) {
  if (!history.length) return null;
  return (
    <div className="history-section">
      <p className="history-label">Recent</p>
      <div className="chips" role="list">
        {history.map((phrase) => (
          <button
            key={phrase}
            className="chip"
            onClick={() => onSelect(phrase)}
            role="listitem"
            aria-label={`Replay "${phrase}"`}
          >
            {phrase}
          </button>
        ))}
      </div>
    </div>
  );
}

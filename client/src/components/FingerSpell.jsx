import { useState, useEffect } from 'react';

// Maps letter to its SVG file name
const LETTER_SVG = (letter) => `/asl-alphabet/${letter.toLowerCase()}.svg`;

export function FingerSpell({ letters, playing, speedMs = 600 }) {
  const [pos, setPos] = useState(0);

  useEffect(() => {
    setPos(0);
  }, [letters]);

  useEffect(() => {
    if (!playing || !letters?.length) return;
    const timer = setInterval(() => {
      setPos((p) => (p + 1) % letters.length);
    }, speedMs);
    return () => clearInterval(timer);
  }, [playing, letters, speedMs]);

  if (!letters?.length) return null;
  const current = letters[pos];

  return (
    <div className="fingerspell-container">
      <img
        className="fingerspell-letter-img"
        src={LETTER_SVG(current)}
        alt={`ASL handshape for letter ${current.toUpperCase()}`}
        key={current}
      />
      <div className="fingerspell-progress" aria-live="polite" aria-atomic="true">
        {letters.map((l, i) => (
          <span key={i} className={i === pos ? 'active' : ''}>
            {l.toUpperCase()}
          </span>
        ))}
      </div>
    </div>
  );
}

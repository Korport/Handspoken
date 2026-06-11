import { useState, useEffect } from 'react';

const LIFEPRINT_ALPHA = 'https://www.lifeprint.com/asl101/fingerspelling/abc-gifs';
const letterUrl = (letter) => `${LIFEPRINT_ALPHA}/${letter.toLowerCase()}.gif`;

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

  // Preload next letter
  const next = letters[(pos + 1) % letters.length];

  return (
    <div className="fingerspell-container">
      <img
        className="fingerspell-letter-img"
        src={letterUrl(current)}
        alt={`ASL handshape for letter ${current.toUpperCase()}`}
        key={current}
      />
      {next !== current && (
        <link rel="preload" as="image" href={letterUrl(next)} />
      )}
      <div className="fingerspell-progress" aria-live="polite" aria-atomic="true">
        {letters.map((l, i) => (
          <span key={i} className={i === pos ? 'active' : ''}>
            {l.toUpperCase()}
          </span>
        ))}
      </div>
      <div className="fingerspell-source">Lifeprint – ASL University</div>
    </div>
  );
}

import { useRef, useEffect } from 'react';
import { FingerSpell } from './FingerSpell';

const GIPHY_SOURCES = ['Sign With Robert via GIPHY', 'GIPHY'];

function isGiphySource(source) {
  return GIPHY_SOURCES.some((s) => source?.includes(s.split(' ')[0]));
}

export function SignPlayer({ wordEntry, playing, fingerSpeedMs }) {
  const videoRef = useRef(null);

  useEffect(() => {
    if (!videoRef.current) return;
    if (playing) {
      videoRef.current.play().catch(() => {});
    } else {
      videoRef.current.pause();
    }
  }, [playing]);

  // Restart video when entry changes
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      if (playing) videoRef.current.play().catch(() => {});
    }
  }, [wordEntry]);

  if (!wordEntry) return null;
  const { mediaUrl, mediaType, source, letters } = wordEntry;
  const showGiphyBadge = isGiphySource(source);

  return (
    <>
      {mediaType === 'fingerspell' ? (
        <FingerSpell letters={letters} playing={playing} speedMs={fingerSpeedMs} />
      ) : (
        <div className="media-container">
          {mediaType === 'mp4' ? (
            <video
              ref={videoRef}
              src={mediaUrl}
              loop
              muted
              playsInline
              autoPlay={playing}
            />
          ) : (
            <img src={mediaUrl} alt={`ASL sign`} />
          )}
          <span className="source-badge">{source}</span>
          {showGiphyBadge && (
            <span className="giphy-badge">Powered by GIPHY</span>
          )}
        </div>
      )}
    </>
  );
}

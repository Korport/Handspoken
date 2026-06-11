import { useRef, useEffect } from 'react';
import { FingerSpell } from './FingerSpell';

export function SignPlayer({ wordEntry, playing, fingerSpeedMs }) {
  const videoRef = useRef(null);

  useEffect(() => {
    if (!videoRef.current) return;
    if (playing) videoRef.current.play().catch(() => {});
    else videoRef.current.pause();
  }, [playing]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      if (playing) videoRef.current.play().catch(() => {});
    }
  }, [wordEntry]);

  if (!wordEntry) return null;
  const { mediaUrl, mediaType, source, letters } = wordEntry;

  return (
    <>
      {mediaType === 'fingerspell' ? (
        <FingerSpell letters={letters} playing={playing} speedMs={fingerSpeedMs} />
      ) : (
        <div className="media-container">
          {mediaType === 'mp4' ? (
            <video ref={videoRef} src={mediaUrl} loop muted playsInline autoPlay={playing} />
          ) : (
            <img src={mediaUrl} alt="ASL sign" />
          )}
          <span className="source-badge">{source}</span>
        </div>
      )}
    </>
  );
}

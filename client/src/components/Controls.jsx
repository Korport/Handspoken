export function Controls({
  playing, onPlay, onPause, onPrev, onNext, onReplay,
  canPrev, canNext, fingerSpeedMs, onSpeedChange, showSpeedControl,
}) {
  return (
    <div className="controls" role="toolbar" aria-label="Playback controls">
      <button
        className="ctrl-btn"
        onClick={onReplay}
        title="Replay phrase"
        aria-label="Replay phrase"
      >↩</button>

      <button
        className="ctrl-btn"
        onClick={onPrev}
        disabled={!canPrev}
        title="Previous word"
        aria-label="Previous word"
      >‹</button>

      <button
        className="ctrl-btn primary"
        onClick={playing ? onPause : onPlay}
        aria-label={playing ? 'Pause' : 'Play'}
        title={playing ? 'Pause' : 'Play'}
      >
        {playing ? '⏸' : '▶'}
      </button>

      <button
        className="ctrl-btn"
        onClick={onNext}
        disabled={!canNext}
        title="Next word"
        aria-label="Next word"
      >›</button>

      {showSpeedControl && (
        <label style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <span className="speed-label">Letter speed</span>
          <select
            className="speed-select"
            value={fingerSpeedMs}
            onChange={(e) => onSpeedChange(Number(e.target.value))}
            aria-label="Fingerspelling speed"
          >
            <option value={300}>Fast</option>
            <option value={600}>Normal</option>
            <option value={1000}>Slow</option>
            <option value={1500}>Very slow</option>
          </select>
        </label>
      )}
    </div>
  );
}

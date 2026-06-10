import { useState } from 'react';
import './App.css';
import { SearchBar } from './components/SearchBar';
import { SignPlayer } from './components/SignPlayer';
import { Controls } from './components/Controls';
import { WordHistory, useWordHistory } from './components/WordHistory';
import { useTranslate } from './hooks/useTranslate';
import { usePlayer } from './hooks/usePlayer';

function WordPips({ words, index }) {
  if (!words.length) return null;
  return (
    <div className="word-indicator" aria-hidden="true">
      {words.map((_, i) => (
        <div
          key={i}
          className={`word-pip ${i === index ? 'active' : i < index ? 'done' : ''}`}
        />
      ))}
    </div>
  );
}

export default function App() {
  const { words, loading, error, translate } = useTranslate();
  const { index, playing, play, pause, prev, next, replay, setIndex } = usePlayer(words);
  const { history, addPhrase } = useWordHistory();
  const [fingerSpeedMs, setFingerSpeedMs] = useState(600);
  const [giphyDown, setGiphyDown] = useState(false);

  const currentWord = words[index];
  const hasFingerSpell = words.some((w) => w.mediaType === 'fingerspell');
  // Preload next word's media
  const nextWord = words[index + 1];

  const handleSearch = async (phrase) => {
    setGiphyDown(false);
    addPhrase(phrase);
    await translate(phrase);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">Handspoken</h1>
        <p className="app-subtitle">English → ASL, word by word</p>
      </header>

      <SearchBar onSubmit={handleSearch} disabled={loading} />

      {history.length > 0 && (
        <WordHistory history={history} onSelect={handleSearch} />
      )}

      {error && (
        <div className="notice error" role="alert">
          {error.includes('fetch') || error.includes('Network')
            ? 'GIPHY is unreachable — showing fingerspelling for all words.'
            : `Error: ${error}`}
        </div>
      )}

      {giphyDown && (
        <div className="notice" role="status">
          GIPHY unreachable — falling back to fingerspelling.
        </div>
      )}

      <div className="player-area" role="main" aria-live="polite" aria-atomic="false">
        {loading && (
          <div className="skeleton skeleton-media" aria-label="Loading signs…" />
        )}

        {!loading && words.length > 0 && (
          <>
            <WordPips words={words} index={index} />

            <SignPlayer
              wordEntry={currentWord}
              playing={playing}
              fingerSpeedMs={fingerSpeedMs}
            />

            {/* Preload next word */}
            {nextWord?.mediaType === 'mp4' && nextWord.mediaUrl && (
              <link rel="preload" as="video" href={nextWord.mediaUrl} />
            )}
            {nextWord?.mediaType === 'gif' && nextWord.mediaUrl && (
              <link rel="preload" as="image" href={nextWord.mediaUrl} />
            )}

            <div>
              <div className="current-word" aria-live="polite">
                {currentWord?.word}
              </div>
              <div className="word-counter">
                {index + 1} / {words.length}
              </div>
              {currentWord?.mediaType === 'fingerspell' && (
                <div className="notice" style={{ marginTop: 8 }}>
                  No sign found — fingerspelling instead.
                </div>
              )}
            </div>

            <Controls
              playing={playing}
              onPlay={play}
              onPause={pause}
              onPrev={prev}
              onNext={next}
              onReplay={replay}
              canPrev={index > 0}
              canNext={index < words.length - 1}
              fingerSpeedMs={fingerSpeedMs}
              onSpeedChange={setFingerSpeedMs}
              showSpeedControl={hasFingerSpell}
            />
          </>
        )}

        {!loading && !words.length && !error && (
          <div style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: 32 }}>
            <p style={{ fontSize: '3rem', marginBottom: 8 }}>👐</p>
            <p>Type a word or phrase above to get started.</p>
          </div>
        )}
      </div>

      <footer className="app-footer">
        <p>
          <strong>Note:</strong> This app shows word-by-word signs (Signed English style), not true ASL grammar.
          It is a learning aid, not a certified interpreter.
        </p>
        <p style={{ marginTop: 6 }}>
          Signs sourced via{' '}
          <a href="https://giphy.com" target="_blank" rel="noopener noreferrer">GIPHY</a>{' '}
          &amp;{' '}
          <a href="https://www.youtube.com/@signwithrobert" target="_blank" rel="noopener noreferrer">Sign With Robert</a>.
        </p>
      </footer>
    </div>
  );
}

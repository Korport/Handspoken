import { useState } from 'react';

export function SearchBar({ onSubmit, disabled }) {
  const [value, setValue] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (value.trim()) onSubmit(value.trim());
  };

  return (
    <form className="search-form" onSubmit={handleSubmit}>
      <input
        className="search-input"
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Type a word or phrase…"
        aria-label="ASL phrase to translate"
        autoComplete="off"
        autoCorrect="off"
        spellCheck="false"
        disabled={disabled}
      />
      <button
        className="search-btn"
        type="submit"
        disabled={disabled || !value.trim()}
        aria-label="Translate"
      >
        Translate
      </button>
    </form>
  );
}

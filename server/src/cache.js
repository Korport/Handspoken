const fs = require('fs');
const path = require('path');

const CACHE_PATH = process.env.CACHE_PATH || path.join(__dirname, '../../data/cache.json');

function load() {
  try {
    return JSON.parse(fs.readFileSync(CACHE_PATH, 'utf8'));
  } catch {
    return {};
  }
}

function save(store) {
  const dir = path.dirname(CACHE_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(CACHE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

// In-memory store, loaded once at startup
let store = load();

function get(word) {
  return store[word] || null;
}

function set(word, entry) {
  store[word] = entry;
  try { save(store); } catch (e) { console.error('cache write error:', e.message); }
}

module.exports = { get, set };

const cache = require('./cache');
const { lookupLifeprint } = require('./lifeprint');

const COMMON_PHRASES = [
  'thank you', 'good morning', 'good night', 'good afternoon',
  'how are you', 'nice to meet you', 'i love you', 'what is your name',
  'my name is', 'excuse me', 'good luck', 'see you later',
  'i dont know', 'i understand', 'how much', 'what time',
];

function splitAndClean(phrase) {
  return phrase
    .toLowerCase()
    .replace(/[^a-z0-9\s']/g, '')
    .split(/\s+/)
    .filter(Boolean);
}

function makeFingerSpell(word) {
  const letters = word.toLowerCase().replace(/[^a-z]/g, '').split('');
  return {
    word,
    mediaUrl: null,
    mediaType: 'fingerspell',
    letters,
    source: 'Fingerspelled',
  };
}

function resolveSingleWord(word) {
  const cached = cache.get(word);
  if (cached) return cached;

  const result = lookupLifeprint(word);

  if (result) {
    const entry = { word, mediaUrl: result.url, mediaType: 'gif', source: result.source };
    cache.set(word, entry);
    return entry;
  }

  const fs = makeFingerSpell(word);
  cache.set(word, fs);
  return fs;
}

async function translatePhrase(phrase) {
  const words = splitAndClean(phrase);
  if (!words.length) return [];

  const results = [];
  let i = 0;

  while (i < words.length) {
    let matched = false;
    // Try longest common phrases first
    for (const cp of COMMON_PHRASES.sort((a, b) => b.split(' ').length - a.split(' ').length)) {
      const cpWords = cp.split(' ');
      const slice = words.slice(i, i + cpWords.length).join(' ');
      if (slice === cp) {
        const entry = await resolveSingleWord(cp);
        results.push({ ...entry, word: cp });
        i += cpWords.length;
        matched = true;
        break;
      }
    }
    if (!matched) {
      const entry = await resolveSingleWord(words[i]);
      results.push(entry);
      i++;
    }
  }

  return results;
}

module.exports = { translatePhrase, splitAndClean };

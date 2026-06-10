const cache = require('./cache');
const { lookupSignWithRobert, lookupGeneralASL } = require('./giphy');

// Known multi-word phrases that may have a single sign
const COMMON_PHRASES = [
  'thank you', 'good morning', 'good night', 'good afternoon',
  'how are you', 'nice to meet you', 'i love you', 'what is your name',
  'my name is', 'please', 'excuse me', 'good luck', 'see you later',
  'what time', 'how much', 'i dont know', 'i understand',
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

async function resolveSingleWord(word) {
  const cached = cache.get(word);
  if (cached) return cached;

  let result = null;

  // Tier 1: Sign With Robert
  try {
    result = await lookupSignWithRobert(word);
  } catch (e) {
    // GIPHY unreachable — fall through
  }

  // Tier 2: General ASL search
  if (!result) {
    try {
      result = await lookupGeneralASL(word);
    } catch (e) {
      // fall through
    }
  }

  if (result) {
    const entry = {
      word,
      mediaUrl: result.url,
      mediaType: result.type,
      source: result.source,
    };
    cache.set(word, entry);
    return entry;
  }

  // Tier 3: Fingerspell — cache it too
  const fs = makeFingerSpell(word);
  cache.set(word, fs);
  return fs;
}

async function translatePhrase(phrase) {
  const words = splitAndClean(phrase);
  if (!words.length) return [];

  const results = [];

  // Try to match leading multi-word phrases first
  let i = 0;
  while (i < words.length) {
    let matched = false;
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

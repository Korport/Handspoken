const dictionary = require('./lifeprint-dictionary.json');

// Lookup keys are lowercased. Phrases like "thank you" are stored as-is.
// For multi-word inputs we also try with spaces removed as a fallback key.
function lookupLifeprint(word) {
  const key = word.toLowerCase().trim();

  // Exact match (covers single words and known phrases like "thank you")
  if (dictionary[key]) {
    return { url: dictionary[key], source: 'Lifeprint – ASL University' };
  }

  // No-space variant ("thankyou" → "thank you" entry etc.)
  const nospace = key.replace(/\s+/g, '');
  for (const [dictKey, url] of Object.entries(dictionary)) {
    if (dictKey.replace(/\s+/g, '') === nospace) {
      return { url, source: 'Lifeprint – ASL University' };
    }
  }

  return null;
}

module.exports = { lookupLifeprint };

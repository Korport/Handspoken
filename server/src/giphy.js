const axios = require('axios');

const GIPHY_API_BASE = 'https://api.giphy.com/v1/gifs/search';
const GIPHY_API_KEY = process.env.GIPHY_API_KEY;
const SWR_USERNAME = 'signwithrobert';

async function searchGiphy(query, limit = 10) {
  if (!GIPHY_API_KEY) throw new Error('GIPHY_API_KEY not set');
  const resp = await axios.get(GIPHY_API_BASE, {
    params: { api_key: GIPHY_API_KEY, q: query, limit, rating: 'g', lang: 'en' },
    timeout: 5000,
  });
  return resp.data.data || [];
}

// Accept if any meaningful word from the search phrase appears in title/slug
function isRelevant(gif, searchWord) {
  const title = (gif.title || '').toLowerCase();
  const slug = (gif.slug || '').toLowerCase();
  const words = searchWord.toLowerCase().split(/\s+/).filter(w => w.length > 2);
  return words.some(w => title.includes(w) || slug.includes(w));
}

function extractMedia(gif) {
  const mp4 = gif.images?.fixed_height?.mp4;
  const gifUrl = gif.images?.fixed_height?.url || gif.images?.original?.url;
  if (mp4) return { url: mp4, type: 'mp4' };
  if (gifUrl) return { url: gifUrl, type: 'gif' };
  return null;
}

async function lookupSignWithRobert(word) {
  const results = await searchGiphy(`sign with robert ${word}`);

  // First pass: from SWR channel AND title-relevant
  for (const gif of results) {
    if (gif.username === SWR_USERNAME && isRelevant(gif, word)) {
      const media = extractMedia(gif);
      if (media) return { ...media, source: 'Sign With Robert via GIPHY' };
    }
  }

  // Second pass: from SWR channel, trust the channel even without title match
  for (const gif of results) {
    if (gif.username === SWR_USERNAME) {
      const media = extractMedia(gif);
      if (media) return { ...media, source: 'Sign With Robert via GIPHY' };
    }
  }

  return null;
}

async function lookupGeneralASL(word) {
  // Try two query forms — shorter query works better for multi-word phrases
  const queries = [`${word} asl`, `${word} sign language`];

  for (const q of queries) {
    const results = await searchGiphy(q);
    for (const gif of results) {
      if (isRelevant(gif, word)) {
        const media = extractMedia(gif);
        if (media) return { ...media, source: 'GIPHY' };
      }
    }
  }

  return null;
}

module.exports = { lookupSignWithRobert, lookupGeneralASL };

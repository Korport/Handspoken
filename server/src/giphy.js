const axios = require('axios');

const GIPHY_API_BASE = 'https://api.giphy.com/v1/gifs/search';
const GIPHY_API_KEY = process.env.GIPHY_API_KEY;

async function searchGiphy(query, limit = 5) {
  if (!GIPHY_API_KEY) throw new Error('GIPHY_API_KEY not set');
  const resp = await axios.get(GIPHY_API_BASE, {
    params: {
      api_key: GIPHY_API_KEY,
      q: query,
      limit,
      rating: 'g',
      lang: 'en',
    },
    timeout: 5000,
  });
  return resp.data.data || [];
}

function isRelevant(gif, searchWord) {
  const title = (gif.title || '').toLowerCase();
  const slug = (gif.slug || '').toLowerCase();
  const word = searchWord.toLowerCase();
  // Accept if title or slug contains the searched word
  return title.includes(word) || slug.includes(word);
}

function extractMedia(gif) {
  const mp4 = gif.images?.fixed_height?.mp4;
  const gifUrl = gif.images?.fixed_height?.url || gif.images?.original?.url;
  if (mp4) return { url: mp4, type: 'mp4' };
  if (gifUrl) return { url: gifUrl, type: 'gif' };
  return null;
}

async function lookupSignWithRobert(word) {
  const results = await searchGiphy(`@signwithrobert ${word}`);
  for (const gif of results) {
    if (isRelevant(gif, word)) {
      const media = extractMedia(gif);
      if (media) return { ...media, source: 'Sign With Robert via GIPHY' };
    }
  }
  return null;
}

async function lookupGeneralASL(word) {
  const results = await searchGiphy(`${word} ASL sign language`);
  for (const gif of results) {
    if (isRelevant(gif, word)) {
      const media = extractMedia(gif);
      if (media) return { ...media, source: 'GIPHY' };
    }
  }
  return null;
}

module.exports = { lookupSignWithRobert, lookupGeneralASL };

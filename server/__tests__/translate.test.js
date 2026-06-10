jest.mock('../src/giphy');
jest.mock('../src/cache');

const { lookupSignWithRobert, lookupGeneralASL } = require('../src/giphy');
const cache = require('../src/cache');
const { translatePhrase, splitAndClean } = require('../src/translate');

beforeEach(() => {
  jest.clearAllMocks();
  cache.get.mockReturnValue(null);
  cache.set.mockImplementation(() => {});
});

describe('splitAndClean', () => {
  it('lowercases and strips punctuation', () => {
    expect(splitAndClean('Hello, World!')).toEqual(['hello', 'world']);
  });
  it('filters empty tokens', () => {
    expect(splitAndClean('  foo   bar  ')).toEqual(['foo', 'bar']);
  });
  it('preserves apostrophes in contractions', () => {
    expect(splitAndClean("don't")).toEqual(["don't"]);
  });
});

describe('translatePhrase fallback chain', () => {
  it('returns Sign With Robert result when found', async () => {
    lookupSignWithRobert.mockResolvedValue({
      url: 'https://giphy.com/foo.mp4',
      type: 'mp4',
      source: 'Sign With Robert via GIPHY',
    });
    const results = await translatePhrase('hello');
    expect(results[0].mediaType).toBe('mp4');
    expect(results[0].source).toBe('Sign With Robert via GIPHY');
    expect(cache.set).toHaveBeenCalledWith('hello', expect.objectContaining({ mediaType: 'mp4' }));
  });

  it('falls back to general ASL when SignWithRobert misses', async () => {
    lookupSignWithRobert.mockResolvedValue(null);
    lookupGeneralASL.mockResolvedValue({
      url: 'https://giphy.com/bar.gif',
      type: 'gif',
      source: 'GIPHY',
    });
    const results = await translatePhrase('water');
    expect(results[0].source).toBe('GIPHY');
  });

  it('fingerspells when both GIPHY tiers miss', async () => {
    lookupSignWithRobert.mockResolvedValue(null);
    lookupGeneralASL.mockResolvedValue(null);
    const results = await translatePhrase('xyz');
    expect(results[0].mediaType).toBe('fingerspell');
    expect(results[0].letters).toEqual(['x', 'y', 'z']);
    expect(results[0].source).toBe('Fingerspelled');
  });

  it('fingerspells when GIPHY throws (unreachable)', async () => {
    lookupSignWithRobert.mockRejectedValue(new Error('Network error'));
    lookupGeneralASL.mockRejectedValue(new Error('Network error'));
    const results = await translatePhrase('hello');
    expect(results[0].mediaType).toBe('fingerspell');
  });

  it('uses cache on second lookup', async () => {
    const cached = { word: 'hello', mediaUrl: 'https://x.com/a.mp4', mediaType: 'mp4', source: 'Sign With Robert via GIPHY' };
    cache.get.mockReturnValue(cached);
    const results = await translatePhrase('hello');
    expect(results[0]).toEqual(cached);
    expect(lookupSignWithRobert).not.toHaveBeenCalled();
  });

  it('handles multi-word common phrases', async () => {
    lookupSignWithRobert.mockResolvedValue({
      url: 'https://giphy.com/ty.mp4',
      type: 'mp4',
      source: 'Sign With Robert via GIPHY',
    });
    const results = await translatePhrase('thank you');
    expect(results).toHaveLength(1);
    expect(results[0].word).toBe('thank you');
  });

  it('translates multiple words', async () => {
    lookupSignWithRobert.mockResolvedValue(null);
    lookupGeneralASL.mockResolvedValue(null);
    const results = await translatePhrase('cat dog');
    expect(results).toHaveLength(2);
    expect(results[0].word).toBe('cat');
    expect(results[1].word).toBe('dog');
  });
});

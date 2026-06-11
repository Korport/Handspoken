jest.mock('../src/lifeprint');
jest.mock('../src/cache');

const { lookupLifeprint } = require('../src/lifeprint');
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
  it('returns Lifeprint result when found', async () => {
    lookupLifeprint.mockReturnValue({
      url: 'https://www.lifeprint.com/asl101/gifs-animated/hello.gif',
      source: 'Lifeprint – ASL University',
    });
    const results = await translatePhrase('hello');
    expect(results[0].mediaType).toBe('gif');
    expect(results[0].source).toBe('Lifeprint – ASL University');
    expect(cache.set).toHaveBeenCalledWith('hello', expect.objectContaining({ mediaType: 'gif' }));
  });

  it('fingerspells when Lifeprint has no result', async () => {
    lookupLifeprint.mockReturnValue(null);
    const results = await translatePhrase('xyz');
    expect(results[0].mediaType).toBe('fingerspell');
    expect(results[0].letters).toEqual(['x', 'y', 'z']);
    expect(results[0].source).toBe('Fingerspelled');
  });

  it('uses cache on second lookup', async () => {
    const cached = {
      word: 'hello',
      mediaUrl: 'https://www.lifeprint.com/asl101/gifs-animated/hello.gif',
      mediaType: 'gif',
      source: 'Lifeprint – ASL University',
    };
    cache.get.mockReturnValue(cached);
    const results = await translatePhrase('hello');
    expect(results[0]).toEqual(cached);
    expect(lookupLifeprint).not.toHaveBeenCalled();
  });

  it('handles multi-word common phrases as a unit', async () => {
    lookupLifeprint.mockReturnValue({
      url: 'https://www.lifeprint.com/asl101/gifs-animated/thank-you.gif',
      source: 'Lifeprint – ASL University',
    });
    const results = await translatePhrase('thank you');
    expect(results).toHaveLength(1);
    expect(results[0].word).toBe('thank you');
  });

  it('translates multiple words independently', async () => {
    lookupLifeprint.mockReturnValue(null);
    const results = await translatePhrase('cat dog');
    expect(results).toHaveLength(2);
    expect(results[0].word).toBe('cat');
    expect(results[1].word).toBe('dog');
  });

  it('splits phrase into individual words when phrase lookup misses', async () => {
    lookupLifeprint.mockReturnValue(null);
    const results = await translatePhrase('purple elephant');
    expect(results).toHaveLength(2);
    expect(results.every(r => r.mediaType === 'fingerspell')).toBe(true);
  });
});

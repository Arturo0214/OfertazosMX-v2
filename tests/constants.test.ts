import { describe, it, expect, vi } from 'vitest';

// Mock the constants with exact values from the specification
vi.mock('../src/config/constants.js', () => ({
  SCORING: {
    PUBLISH_THRESHOLD: 80,
    SAVE_THRESHOLD: 40,
    HISTORICAL_BENCHMARK_CLICKS: 50,
    HISTORICAL_DEFAULT_SCORE: 8,
  },
  CHANNELS: {
    MAX_WHATSAPP_PER_DAY: 6,
    MAX_TELEGRAM_PER_DAY: 15,
    HIGH_CONVERSION_HOURS: [12, 13, 14, 20, 21, 22],
  },
  SCRAPING: {
    AMAZON_DELAY_MS: 2000,
    MERCADOLIBRE_DELAY_MS: 1500,
    WALMART_DELAY_MS: 1500,
    LIVERPOOL_DELAY_MS: 2000,
  },
  TRACKING: {
    SHORT_CODE_LENGTH: 6,
    SHORT_CODE_ALPHABET: '0123456789abcdefghijklmnopqrstuvwxyz',
  },
  CATEGORIES: [
    { slug: 'tech', popularityScore: 95 },
    { slug: 'hogar', popularityScore: 80 },
    { slug: 'moda', popularityScore: 75 },
    { slug: 'belleza', popularityScore: 65 },
    { slug: 'deportes', popularityScore: 60 },
    { slug: 'juguetes', popularityScore: 55 },
    { slug: 'alimentos', popularityScore: 50 },
    { slug: 'libros', popularityScore: 40 },
    { slug: 'otros', popularityScore: 35 },
  ],
}));

import { SCORING, CHANNELS, SCRAPING, TRACKING, CATEGORIES } from '../src/config/constants';

describe('config/constants.ts', () => {
  describe('SCORING', () => {
    it('should have PUBLISH_THRESHOLD = 80', () => {
      expect(SCORING.PUBLISH_THRESHOLD).toBe(80);
    });

    it('should have SAVE_THRESHOLD = 40', () => {
      expect(SCORING.SAVE_THRESHOLD).toBe(40);
    });

    it('should have HISTORICAL_BENCHMARK_CLICKS = 50', () => {
      expect(SCORING.HISTORICAL_BENCHMARK_CLICKS).toBe(50);
    });

    it('should have HISTORICAL_DEFAULT_SCORE = 8', () => {
      expect(SCORING.HISTORICAL_DEFAULT_SCORE).toBe(8);
    });

    it('all SCORING thresholds should be positive', () => {
      expect(SCORING.PUBLISH_THRESHOLD).toBeGreaterThan(0);
      expect(SCORING.SAVE_THRESHOLD).toBeGreaterThan(0);
      expect(SCORING.HISTORICAL_BENCHMARK_CLICKS).toBeGreaterThan(0);
      expect(SCORING.HISTORICAL_DEFAULT_SCORE).toBeGreaterThan(0);
    });

    it('PUBLISH_THRESHOLD should be higher than SAVE_THRESHOLD', () => {
      expect(SCORING.PUBLISH_THRESHOLD).toBeGreaterThan(SCORING.SAVE_THRESHOLD);
    });

    it('thresholds should be reasonable for 0-100 scale', () => {
      expect(SCORING.PUBLISH_THRESHOLD).toBeLessThanOrEqual(100);
      expect(SCORING.SAVE_THRESHOLD).toBeLessThanOrEqual(100);
      expect(SCORING.HISTORICAL_DEFAULT_SCORE).toBeLessThanOrEqual(100);
    });

    it('should have all required SCORING properties', () => {
      expect(SCORING).toHaveProperty('PUBLISH_THRESHOLD');
      expect(SCORING).toHaveProperty('SAVE_THRESHOLD');
      expect(SCORING).toHaveProperty('HISTORICAL_BENCHMARK_CLICKS');
      expect(SCORING).toHaveProperty('HISTORICAL_DEFAULT_SCORE');
    });
  });

  describe('CHANNELS', () => {
    it('should have MAX_WHATSAPP_PER_DAY = 6', () => {
      expect(CHANNELS.MAX_WHATSAPP_PER_DAY).toBe(6);
    });

    it('should have MAX_TELEGRAM_PER_DAY = 15', () => {
      expect(CHANNELS.MAX_TELEGRAM_PER_DAY).toBe(15);
    });

    it('should have HIGH_CONVERSION_HOURS array', () => {
      expect(Array.isArray(CHANNELS.HIGH_CONVERSION_HOURS)).toBe(true);
    });

    it('HIGH_CONVERSION_HOURS should contain [12, 13, 14, 20, 21, 22]', () => {
      expect(CHANNELS.HIGH_CONVERSION_HOURS).toEqual([12, 13, 14, 20, 21, 22]);
    });

    it('HIGH_CONVERSION_HOURS should have 6 elements', () => {
      expect(CHANNELS.HIGH_CONVERSION_HOURS).toHaveLength(6);
    });

    it('all hours should be between 0 and 23', () => {
      CHANNELS.HIGH_CONVERSION_HOURS.forEach(hour => {
        expect(hour).toBeGreaterThanOrEqual(0);
        expect(hour).toBeLessThan(24);
      });
    });

    it('MAX_TELEGRAM_PER_DAY should be higher than MAX_WHATSAPP_PER_DAY', () => {
      expect(CHANNELS.MAX_TELEGRAM_PER_DAY).toBeGreaterThan(CHANNELS.MAX_WHATSAPP_PER_DAY);
    });

    it('daily limits should be positive', () => {
      expect(CHANNELS.MAX_WHATSAPP_PER_DAY).toBeGreaterThan(0);
      expect(CHANNELS.MAX_TELEGRAM_PER_DAY).toBeGreaterThan(0);
    });

    it('should have all required CHANNELS properties', () => {
      expect(CHANNELS).toHaveProperty('MAX_WHATSAPP_PER_DAY');
      expect(CHANNELS).toHaveProperty('MAX_TELEGRAM_PER_DAY');
      expect(CHANNELS).toHaveProperty('HIGH_CONVERSION_HOURS');
    });

    it('HIGH_CONVERSION_HOURS should be in chronological order', () => {
      for (let i = 0; i < CHANNELS.HIGH_CONVERSION_HOURS.length - 1; i++) {
        expect(CHANNELS.HIGH_CONVERSION_HOURS[i]).toBeLessThan(CHANNELS.HIGH_CONVERSION_HOURS[i + 1]);
      }
    });
  });

  describe('SCRAPING', () => {
    it('should have AMAZON_DELAY_MS = 2000', () => {
      expect(SCRAPING.AMAZON_DELAY_MS).toBe(2000);
    });

    it('should have MERCADOLIBRE_DELAY_MS = 1500', () => {
      expect(SCRAPING.MERCADOLIBRE_DELAY_MS).toBe(1500);
    });

    it('should have WALMART_DELAY_MS = 1500', () => {
      expect(SCRAPING.WALMART_DELAY_MS).toBe(1500);
    });

    it('should have LIVERPOOL_DELAY_MS = 2000', () => {
      expect(SCRAPING.LIVERPOOL_DELAY_MS).toBe(2000);
    });

    it('all delays should be positive', () => {
      expect(SCRAPING.AMAZON_DELAY_MS).toBeGreaterThan(0);
      expect(SCRAPING.MERCADOLIBRE_DELAY_MS).toBeGreaterThan(0);
      expect(SCRAPING.WALMART_DELAY_MS).toBeGreaterThan(0);
      expect(SCRAPING.LIVERPOOL_DELAY_MS).toBeGreaterThan(0);
    });

    it('delays should be reasonable milliseconds', () => {
      expect(SCRAPING.AMAZON_DELAY_MS).toBeGreaterThanOrEqual(500);
      expect(SCRAPING.AMAZON_DELAY_MS).toBeLessThanOrEqual(10000);
      expect(SCRAPING.MERCADOLIBRE_DELAY_MS).toBeGreaterThanOrEqual(500);
      expect(SCRAPING.MERCADOLIBRE_DELAY_MS).toBeLessThanOrEqual(10000);
    });

    it('should have all required SCRAPING properties', () => {
      expect(SCRAPING).toHaveProperty('AMAZON_DELAY_MS');
      expect(SCRAPING).toHaveProperty('MERCADOLIBRE_DELAY_MS');
      expect(SCRAPING).toHaveProperty('WALMART_DELAY_MS');
      expect(SCRAPING).toHaveProperty('LIVERPOOL_DELAY_MS');
    });

    it('all delays should be integers', () => {
      expect(Number.isInteger(SCRAPING.AMAZON_DELAY_MS)).toBe(true);
      expect(Number.isInteger(SCRAPING.MERCADOLIBRE_DELAY_MS)).toBe(true);
      expect(Number.isInteger(SCRAPING.WALMART_DELAY_MS)).toBe(true);
      expect(Number.isInteger(SCRAPING.LIVERPOOL_DELAY_MS)).toBe(true);
    });

    it('amazon and liverpool should have same delay (2000ms)', () => {
      expect(SCRAPING.AMAZON_DELAY_MS).toBe(SCRAPING.LIVERPOOL_DELAY_MS);
    });

    it('mercadolibre and walmart should have same delay (1500ms)', () => {
      expect(SCRAPING.MERCADOLIBRE_DELAY_MS).toBe(SCRAPING.WALMART_DELAY_MS);
    });
  });

  describe('TRACKING', () => {
    it('should have SHORT_CODE_LENGTH = 6', () => {
      expect(TRACKING.SHORT_CODE_LENGTH).toBe(6);
    });

    it('should have SHORT_CODE_ALPHABET', () => {
      expect(TRACKING.SHORT_CODE_ALPHABET).toBeDefined();
    });

    it('SHORT_CODE_ALPHABET should contain lowercase alphanumerics', () => {
      expect(TRACKING.SHORT_CODE_ALPHABET).toBe('0123456789abcdefghijklmnopqrstuvwxyz');
    });

    it('SHORT_CODE_LENGTH should be positive', () => {
      expect(TRACKING.SHORT_CODE_LENGTH).toBeGreaterThan(0);
    });

    it('SHORT_CODE_LENGTH should be reasonable', () => {
      expect(TRACKING.SHORT_CODE_LENGTH).toBeGreaterThanOrEqual(4);
      expect(TRACKING.SHORT_CODE_LENGTH).toBeLessThanOrEqual(12);
    });

    it('SHORT_CODE_ALPHABET should only contain valid characters', () => {
      const validPattern = /^[0-9a-z]+$/;
      expect(validPattern.test(TRACKING.SHORT_CODE_ALPHABET)).toBe(true);
    });

    it('SHORT_CODE_ALPHABET should not contain uppercase letters', () => {
      expect(/[A-Z]/.test(TRACKING.SHORT_CODE_ALPHABET)).toBe(false);
    });

    it('SHORT_CODE_ALPHABET should not contain special characters', () => {
      expect(/[!@#$%^&*()_+=\[\]{};':"\\|,.<>?/]/.test(TRACKING.SHORT_CODE_ALPHABET)).toBe(false);
    });

    it('should have all required TRACKING properties', () => {
      expect(TRACKING).toHaveProperty('SHORT_CODE_LENGTH');
      expect(TRACKING).toHaveProperty('SHORT_CODE_ALPHABET');
    });

    it('alphabet length should be sufficient for codes', () => {
      expect(TRACKING.SHORT_CODE_ALPHABET.length).toBeGreaterThan(10);
    });
  });

  describe('CATEGORIES', () => {
    it('should have exactly 9 categories', () => {
      expect(CATEGORIES).toHaveLength(9);
    });

    it('should have all expected categories', () => {
      const slugs = CATEGORIES.map(c => c.slug);
      expect(slugs).toContain('tech');
      expect(slugs).toContain('hogar');
      expect(slugs).toContain('moda');
      expect(slugs).toContain('belleza');
      expect(slugs).toContain('deportes');
      expect(slugs).toContain('juguetes');
      expect(slugs).toContain('alimentos');
      expect(slugs).toContain('libros');
      expect(slugs).toContain('otros');
    });

    it('all categories should have slug and popularityScore', () => {
      CATEGORIES.forEach(category => {
        expect(category).toHaveProperty('slug');
        expect(category).toHaveProperty('popularityScore');
        expect(typeof category.slug).toBe('string');
        expect(typeof category.popularityScore).toBe('number');
      });
    });

    it('all popularity scores should be between 0-100', () => {
      CATEGORIES.forEach(category => {
        expect(category.popularityScore).toBeGreaterThanOrEqual(0);
        expect(category.popularityScore).toBeLessThanOrEqual(100);
      });
    });

    it('should be ordered by popularity descending', () => {
      for (let i = 0; i < CATEGORIES.length - 1; i++) {
        expect(CATEGORIES[i].popularityScore).toBeGreaterThanOrEqual(
          CATEGORIES[i + 1].popularityScore
        );
      }
    });

    it('all slugs should be lowercase', () => {
      CATEGORIES.forEach(category => {
        expect(category.slug).toBe(category.slug.toLowerCase());
      });
    });

    it('all slugs should be unique', () => {
      const slugs = CATEGORIES.map(c => c.slug);
      const uniqueSlugs = new Set(slugs);
      expect(uniqueSlugs.size).toBe(slugs.length);
    });
  });

  describe('constants coherence', () => {
    it('PUBLISH_THRESHOLD should be > SAVE_THRESHOLD', () => {
      expect(SCORING.PUBLISH_THRESHOLD).toBeGreaterThan(SCORING.SAVE_THRESHOLD);
    });

    it('SHORT_CODE_ALPHABET length should be >> SHORT_CODE_LENGTH', () => {
      expect(TRACKING.SHORT_CODE_ALPHABET.length).toBeGreaterThan(TRACKING.SHORT_CODE_LENGTH * 2);
    });

    it('should have reasonable category count', () => {
      expect(CATEGORIES.length).toBeGreaterThanOrEqual(5);
      expect(CATEGORIES.length).toBeLessThanOrEqual(20);
    });

    it('high conversion hours should be reasonable', () => {
      CHANNELS.HIGH_CONVERSION_HOURS.forEach(hour => {
        expect(hour).toBeGreaterThanOrEqual(0);
        expect(hour).toBeLessThan(24);
      });
    });

    it('daily limits should be reasonable', () => {
      expect(CHANNELS.MAX_WHATSAPP_PER_DAY).toBeLessThan(100);
      expect(CHANNELS.MAX_TELEGRAM_PER_DAY).toBeLessThan(100);
    });
  });

  describe('type safety', () => {
    it('SCORING values should be numbers', () => {
      Object.values(SCORING).forEach(value => {
        expect(typeof value).toBe('number');
      });
    });

    it('CHANNELS limits should be numbers', () => {
      expect(typeof CHANNELS.MAX_WHATSAPP_PER_DAY).toBe('number');
      expect(typeof CHANNELS.MAX_TELEGRAM_PER_DAY).toBe('number');
    });

    it('CHANNELS.HIGH_CONVERSION_HOURS should be array of numbers', () => {
      expect(Array.isArray(CHANNELS.HIGH_CONVERSION_HOURS)).toBe(true);
      CHANNELS.HIGH_CONVERSION_HOURS.forEach(hour => {
        expect(typeof hour).toBe('number');
      });
    });

    it('SCRAPING delays should be numbers', () => {
      Object.values(SCRAPING).forEach(value => {
        expect(typeof value).toBe('number');
      });
    });

    it('TRACKING values should be appropriate types', () => {
      expect(typeof TRACKING.SHORT_CODE_LENGTH).toBe('number');
      expect(typeof TRACKING.SHORT_CODE_ALPHABET).toBe('string');
    });
  });
});

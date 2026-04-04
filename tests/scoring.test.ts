import { describe, it, expect, beforeAll, vi } from 'vitest';

// Mock constants before importing the module
vi.mock('../src/config/constants.js', () => ({
  SCORING: {
    PUBLISH_THRESHOLD: 80,
    SAVE_THRESHOLD: 40,
    HISTORICAL_BENCHMARK_CLICKS: 50,
    HISTORICAL_DEFAULT_SCORE: 8,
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

vi.mock('../src/scoring/weights.js', () => ({
  SCORE_WEIGHTS: {
    DISCOUNT_MAX: 40,
    DISCOUNT_FULL_AT_PCT: 70,
    CATEGORY_MAX: 25,
    RETAILER_MAX: 20,
    HISTORICAL_MAX: 15,
  },
}));

// Import after mocks
import { calculateDiscountScore, calculateCategoryScore, calculateRetailerScore } from '../src/scoring/engine';

describe('scoring/engine.ts', () => {
  describe('calculateDiscountScore', () => {
    it('should return 0 for discount < 10%', () => {
      expect(calculateDiscountScore(0)).toBe(0);
      expect(calculateDiscountScore(5)).toBe(0);
      expect(calculateDiscountScore(9.9)).toBe(0);
    });

    it('should return 0 for exactly 10%', () => {
      expect(calculateDiscountScore(10)).toBe(0);
    });

    it('should calculate correctly for 35% discount', () => {
      const score = calculateDiscountScore(35);
      expect(score).toBe(20); // (35/70)*40 = 20
    });

    it('should cap at 40 for 70% discount', () => {
      const score = calculateDiscountScore(70);
      expect(score).toBe(40);
    });

    it('should cap at 40 for discount > 70%', () => {
      expect(calculateDiscountScore(100)).toBe(40);
      expect(calculateDiscountScore(150)).toBe(40);
      expect(calculateDiscountScore(200)).toBe(40);
    });

    it('should handle fractional discounts', () => {
      const score = calculateDiscountScore(35.5);
      expect(score).toBeCloseTo(20.28, 1);
    });
  });

  describe('calculateCategoryScore', () => {
    it('should return 23.75 for tech category (95 popularity)', () => {
      const score = calculateCategoryScore('tech');
      expect(score).toBe(23.75); // (95/100)*25 = 23.75
    });

    it('should return correct score for hogar (80 popularity)', () => {
      const score = calculateCategoryScore('hogar');
      expect(score).toBe(20); // (80/100)*25 = 20
    });

    it('should return correct score for moda (75 popularity)', () => {
      const score = calculateCategoryScore('moda');
      expect(score).toBe(18.75); // (75/100)*25 = 18.75
    });

    it('should return correct score for belleza (65 popularity)', () => {
      const score = calculateCategoryScore('belleza');
      expect(score).toBe(16.25); // (65/100)*25 = 16.25
    });

    it('should return default score (8.75) for unknown category', () => {
      const score = calculateCategoryScore('unknown');
      expect(score).toBe(8.75); // (35/100)*25 = 8.75
    });

    it('should return default score (8.75) for empty string', () => {
      const score = calculateCategoryScore('');
      expect(score).toBe(8.75);
    });

    it('should return default score for null-like categories', () => {
      const score = calculateCategoryScore('nonexistent-category');
      expect(score).toBe(8.75);
    });

    it('should calculate all category scores correctly', () => {
      const expectations = [
        { category: 'alimentos', expected: 12.5 }, // 50/100*25
        { category: 'deportes', expected: 15 }, // 60/100*25
        { category: 'juguetes', expected: 13.75 }, // 55/100*25
        { category: 'libros', expected: 10 }, // 40/100*25
        { category: 'otros', expected: 8.75 }, // 35/100*25
      ];

      expectations.forEach(({ category, expected }) => {
        expect(calculateCategoryScore(category)).toBe(expected);
      });
    });
  });

  describe('calculateRetailerScore', () => {
    it('should return 20 for liverpool', () => {
      expect(calculateRetailerScore('liverpool')).toBe(20);
    });

    it('should return 18 for amazon', () => {
      expect(calculateRetailerScore('amazon')).toBe(18);
    });

    it('should return 16 for mercadolibre', () => {
      expect(calculateRetailerScore('mercadolibre')).toBe(16);
    });

    it('should return 15 for walmart', () => {
      expect(calculateRetailerScore('walmart')).toBe(15);
    });

    it('should return 10 for unknown retailer', () => {
      expect(calculateRetailerScore('unknown')).toBe(10);
      expect(calculateRetailerScore('costco')).toBe(10);
      expect(calculateRetailerScore('ebay')).toBe(10);
    });

    it('should return 10 for empty string', () => {
      expect(calculateRetailerScore('')).toBe(10);
    });

    it('should be case-sensitive', () => {
      expect(calculateRetailerScore('Amazon')).toBe(10);
      expect(calculateRetailerScore('AMAZON')).toBe(10);
      expect(calculateRetailerScore('amazon')).toBe(18);
    });
  });
});

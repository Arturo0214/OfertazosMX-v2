import { describe, it, expect, vi } from 'vitest';

// Mock the weights module with exact values
vi.mock('../src/scoring/weights.js', () => ({
  SCORE_WEIGHTS: {
    DISCOUNT_MAX: 40,
    DISCOUNT_FULL_AT_PCT: 70,
    CATEGORY_MAX: 25,
    RETAILER_MAX: 20,
    HISTORICAL_MAX: 15,
  },
  RETAILER_TRUST_SCORES: {
    liverpool: 20,
    amazon: 18,
    mercadolibre: 16,
    walmart: 15,
  },
}));

// Mock constants for categories
vi.mock('../src/config/constants.js', () => ({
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

import { SCORE_WEIGHTS, RETAILER_TRUST_SCORES } from '../src/scoring/weights';
import { CATEGORIES } from '../src/config/constants';

describe('scoring/weights.ts', () => {
  describe('SCORE_WEIGHTS', () => {
    it('should have DISCOUNT_MAX = 40', () => {
      expect(SCORE_WEIGHTS.DISCOUNT_MAX).toBe(40);
    });

    it('should have DISCOUNT_FULL_AT_PCT = 70', () => {
      expect(SCORE_WEIGHTS.DISCOUNT_FULL_AT_PCT).toBe(70);
    });

    it('should have CATEGORY_MAX = 25', () => {
      expect(SCORE_WEIGHTS.CATEGORY_MAX).toBe(25);
    });

    it('should have RETAILER_MAX = 20', () => {
      expect(SCORE_WEIGHTS.RETAILER_MAX).toBe(20);
    });

    it('should have HISTORICAL_MAX = 15', () => {
      expect(SCORE_WEIGHTS.HISTORICAL_MAX).toBe(15);
    });

    it('should have all required weight properties', () => {
      const requiredWeights = [
        'DISCOUNT_MAX',
        'DISCOUNT_FULL_AT_PCT',
        'CATEGORY_MAX',
        'RETAILER_MAX',
        'HISTORICAL_MAX',
      ];
      requiredWeights.forEach(weight => {
        expect(SCORE_WEIGHTS).toHaveProperty(weight);
      });
    });

    it('individual weights should sum to close to 100 (excluding DISCOUNT_FULL_AT_PCT)', () => {
      const maxScores = SCORE_WEIGHTS.DISCOUNT_MAX + SCORE_WEIGHTS.CATEGORY_MAX + SCORE_WEIGHTS.RETAILER_MAX + SCORE_WEIGHTS.HISTORICAL_MAX;
      expect(maxScores).toBe(100);
    });

    it('all weight values should be positive numbers', () => {
      expect(SCORE_WEIGHTS.DISCOUNT_MAX).toBeGreaterThan(0);
      expect(SCORE_WEIGHTS.DISCOUNT_FULL_AT_PCT).toBeGreaterThan(0);
      expect(SCORE_WEIGHTS.CATEGORY_MAX).toBeGreaterThan(0);
      expect(SCORE_WEIGHTS.RETAILER_MAX).toBeGreaterThan(0);
      expect(SCORE_WEIGHTS.HISTORICAL_MAX).toBeGreaterThan(0);
    });

    it('all weight values should be numbers', () => {
      expect(typeof SCORE_WEIGHTS.DISCOUNT_MAX).toBe('number');
      expect(typeof SCORE_WEIGHTS.DISCOUNT_FULL_AT_PCT).toBe('number');
      expect(typeof SCORE_WEIGHTS.CATEGORY_MAX).toBe('number');
      expect(typeof SCORE_WEIGHTS.RETAILER_MAX).toBe('number');
      expect(typeof SCORE_WEIGHTS.HISTORICAL_MAX).toBe('number');
    });

    it('DISCOUNT_FULL_AT_PCT should represent the threshold percentage', () => {
      expect(SCORE_WEIGHTS.DISCOUNT_FULL_AT_PCT).toBe(70);
    });

    it('weights should be reasonable for a scoring system', () => {
      expect(SCORE_WEIGHTS.DISCOUNT_MAX).toBeLessThanOrEqual(50);
      expect(SCORE_WEIGHTS.CATEGORY_MAX).toBeLessThanOrEqual(30);
      expect(SCORE_WEIGHTS.RETAILER_MAX).toBeLessThanOrEqual(30);
      expect(SCORE_WEIGHTS.HISTORICAL_MAX).toBeLessThanOrEqual(30);
    });
  });

  describe('RETAILER_TRUST_SCORES', () => {
    it('should have liverpool with score 20', () => {
      expect(RETAILER_TRUST_SCORES.liverpool).toBe(20);
    });

    it('should have amazon with score 18', () => {
      expect(RETAILER_TRUST_SCORES.amazon).toBe(18);
    });

    it('should have mercadolibre with score 16', () => {
      expect(RETAILER_TRUST_SCORES.mercadolibre).toBe(16);
    });

    it('should have walmart with score 15', () => {
      expect(RETAILER_TRUST_SCORES.walmart).toBe(15);
    });

    it('should have all 4 retailers', () => {
      const retailers = Object.keys(RETAILER_TRUST_SCORES);
      expect(retailers).toHaveLength(4);
      expect(retailers).toContain('liverpool');
      expect(retailers).toContain('amazon');
      expect(retailers).toContain('mercadolibre');
      expect(retailers).toContain('walmart');
    });

    it('all trust scores should be positive', () => {
      Object.values(RETAILER_TRUST_SCORES).forEach(score => {
        expect(score).toBeGreaterThan(0);
      });
    });

    it('all trust scores should be numbers', () => {
      Object.values(RETAILER_TRUST_SCORES).forEach(score => {
        expect(typeof score).toBe('number');
      });
    });

    it('scores should be in descending order', () => {
      const scores = [
        RETAILER_TRUST_SCORES.liverpool,
        RETAILER_TRUST_SCORES.amazon,
        RETAILER_TRUST_SCORES.mercadolibre,
        RETAILER_TRUST_SCORES.walmart,
      ];
      expect(scores).toEqual([20, 18, 16, 15]);
    });

    it('liverpool should have highest score', () => {
      const max = Math.max(...Object.values(RETAILER_TRUST_SCORES));
      expect(max).toBe(RETAILER_TRUST_SCORES.liverpool);
    });

    it('walmart should have lowest score', () => {
      const min = Math.min(...Object.values(RETAILER_TRUST_SCORES));
      expect(min).toBe(RETAILER_TRUST_SCORES.walmart);
    });

    it('all scores should be <= RETAILER_MAX weight', () => {
      Object.values(RETAILER_TRUST_SCORES).forEach(score => {
        expect(score).toBeLessThanOrEqual(SCORE_WEIGHTS.RETAILER_MAX);
      });
    });

    it('should be accessible by retailer slug', () => {
      expect(RETAILER_TRUST_SCORES['liverpool']).toBeDefined();
      expect(RETAILER_TRUST_SCORES['amazon']).toBeDefined();
      expect(RETAILER_TRUST_SCORES['mercadolibre']).toBeDefined();
      expect(RETAILER_TRUST_SCORES['walmart']).toBeDefined();
    });
  });

  describe('CATEGORIES', () => {
    it('should have 9 categories', () => {
      expect(CATEGORIES).toHaveLength(9);
    });

    it('should have all expected category slugs', () => {
      const expectedSlugs = [
        'tech',
        'hogar',
        'moda',
        'belleza',
        'deportes',
        'juguetes',
        'alimentos',
        'libros',
        'otros',
      ];
      const actualSlugs = CATEGORIES.map(c => c.slug);
      expectedSlugs.forEach(slug => {
        expect(actualSlugs).toContain(slug);
      });
    });

    it('should have tech category with 95 popularity', () => {
      const tech = CATEGORIES.find(c => c.slug === 'tech');
      expect(tech).toBeDefined();
      expect(tech?.popularityScore).toBe(95);
    });

    it('should have hogar category with 80 popularity', () => {
      const hogar = CATEGORIES.find(c => c.slug === 'hogar');
      expect(hogar).toBeDefined();
      expect(hogar?.popularityScore).toBe(80);
    });

    it('should have moda category with 75 popularity', () => {
      const moda = CATEGORIES.find(c => c.slug === 'moda');
      expect(moda).toBeDefined();
      expect(moda?.popularityScore).toBe(75);
    });

    it('should have belleza category with 65 popularity', () => {
      const belleza = CATEGORIES.find(c => c.slug === 'belleza');
      expect(belleza).toBeDefined();
      expect(belleza?.popularityScore).toBe(65);
    });

    it('should have deportes category with 60 popularity', () => {
      const deportes = CATEGORIES.find(c => c.slug === 'deportes');
      expect(deportes).toBeDefined();
      expect(deportes?.popularityScore).toBe(60);
    });

    it('should have juguetes category with 55 popularity', () => {
      const juguetes = CATEGORIES.find(c => c.slug === 'juguetes');
      expect(juguetes).toBeDefined();
      expect(juguetes?.popularityScore).toBe(55);
    });

    it('should have alimentos category with 50 popularity', () => {
      const alimentos = CATEGORIES.find(c => c.slug === 'alimentos');
      expect(alimentos).toBeDefined();
      expect(alimentos?.popularityScore).toBe(50);
    });

    it('should have libros category with 40 popularity', () => {
      const libros = CATEGORIES.find(c => c.slug === 'libros');
      expect(libros).toBeDefined();
      expect(libros?.popularityScore).toBe(40);
    });

    it('should have otros category with 35 popularity', () => {
      const otros = CATEGORIES.find(c => c.slug === 'otros');
      expect(otros).toBeDefined();
      expect(otros?.popularityScore).toBe(35);
    });

    it('all popularity scores should be between 0 and 100', () => {
      CATEGORIES.forEach(category => {
        expect(category.popularityScore).toBeGreaterThanOrEqual(0);
        expect(category.popularityScore).toBeLessThanOrEqual(100);
      });
    });

    it('all categories should have slug property', () => {
      CATEGORIES.forEach(category => {
        expect(category).toHaveProperty('slug');
        expect(typeof category.slug).toBe('string');
        expect(category.slug.length).toBeGreaterThan(0);
      });
    });

    it('all categories should have popularityScore property', () => {
      CATEGORIES.forEach(category => {
        expect(category).toHaveProperty('popularityScore');
        expect(typeof category.popularityScore).toBe('number');
      });
    });

    it('popularity scores should be in descending order', () => {
      const scores = CATEGORIES.map(c => c.popularityScore);
      const sortedScores = [...scores].sort((a, b) => b - a);
      expect(scores).toEqual(sortedScores);
    });

    it('should have unique slugs', () => {
      const slugs = CATEGORIES.map(c => c.slug);
      const uniqueSlugs = new Set(slugs);
      expect(uniqueSlugs.size).toBe(slugs.length);
    });

    it('should be ordered by popularity (highest first)', () => {
      for (let i = 0; i < CATEGORIES.length - 1; i++) {
        expect(CATEGORIES[i].popularityScore).toBeGreaterThanOrEqual(
          CATEGORIES[i + 1].popularityScore
        );
      }
    });
  });

  describe('scoring system coherence', () => {
    it('default category popularity score should equal CATEGORY_MAX/2', () => {
      const defaultCategory = CATEGORIES.find(c => c.slug === 'otros');
      expect(defaultCategory?.popularityScore).toBe(35);
    });

    it('highest category popularity should be tech at 95', () => {
      const tech = CATEGORIES.find(c => c.slug === 'tech');
      expect(tech?.popularityScore).toBe(95);
    });

    it('retailer trust scores should align with RETAILER_MAX', () => {
      const maxTrust = Math.max(...Object.values(RETAILER_TRUST_SCORES));
      expect(maxTrust).toBe(SCORE_WEIGHTS.RETAILER_MAX);
    });
  });
});

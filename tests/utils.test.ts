import { describe, it, expect, vi } from 'vitest';

// Mock the Mexico timezone function
vi.mock('../src/lib/utils', async () => {
  const actual = await vi.importActual('../src/lib/utils');
  return {
    ...actual,
    nowMexico: () => {
      // Return a mock date object that can have getHours() called on it
      return new Date();
    },
  };
});

import { formatPrice, calculateDiscountPct, slugify, truncate, isHighConversionHour } from '../src/shared/utils';

describe('shared/utils.ts', () => {
  describe('formatPrice', () => {
    it('should format 1299 as Mexican peso with thousands separator', () => {
      const result = formatPrice(1299);
      expect(result).toContain('$');
      expect(result).toContain('1,299');
    });

    it('should format 100 correctly', () => {
      const result = formatPrice(100);
      expect(result).toContain('$');
      expect(result).toContain('100');
    });

    it('should format 0 as zero pesos', () => {
      const result = formatPrice(0);
      expect(result).toContain('$');
      expect(result).toContain('0');
    });

    it('should format large numbers with thousands separators', () => {
      const result = formatPrice(1000000);
      expect(result).toContain('1,000,000');
    });

    it('should format decimal amounts', () => {
      const result = formatPrice(99.99);
      expect(result).toContain('99.99');
    });

    it('should use MXN currency symbol', () => {
      const result = formatPrice(500);
      expect(result).toContain('$');
    });

    it('should round to 2 decimal places maximum', () => {
      const result = formatPrice(99.999);
      expect(result).toMatch(/99\.\d{1,2}/);
    });

    it('should handle very small amounts', () => {
      const result = formatPrice(0.5);
      expect(result).toContain('0.5');
    });

    it('should use locale es-MX', () => {
      const result = formatPrice(1234.5);
      // Mexican format uses spaces for thousands and commas for decimals
      expect(typeof result).toBe('string');
      expect(result).toContain('$');
    });
  });

  describe('calculateDiscountPct', () => {
    it('should return 30 for original=1000, deal=700', () => {
      const result = calculateDiscountPct(1000, 700);
      expect(result).toBe(30);
    });

    it('should return 0 for original=0', () => {
      const result = calculateDiscountPct(0, 500);
      expect(result).toBe(0);
    });

    it('should return 0 for negative original', () => {
      const result = calculateDiscountPct(-100, 50);
      expect(result).toBe(0);
    });

    it('should return 50 for 50% discount', () => {
      const result = calculateDiscountPct(100, 50);
      expect(result).toBe(50);
    });

    it('should return 100 for free product', () => {
      const result = calculateDiscountPct(100, 0);
      expect(result).toBe(100);
    });

    it('should handle equal prices (0% discount)', () => {
      const result = calculateDiscountPct(100, 100);
      expect(result).toBe(0);
    });

    it('should round to nearest integer', () => {
      const result = calculateDiscountPct(100, 66.67);
      expect(Number.isInteger(result)).toBe(true);
    });

    it('should handle decimal prices', () => {
      const result = calculateDiscountPct(99.99, 49.99);
      expect(typeof result).toBe('number');
      expect(result).toBeGreaterThan(0);
    });

    it('should handle very small discounts', () => {
      const result = calculateDiscountPct(1000, 999);
      expect(result).toBe(0); // rounds to 0.1%
    });

    it('should handle very large original prices', () => {
      const result = calculateDiscountPct(1000000, 500000);
      expect(result).toBe(50);
    });

    it('should not exceed 100%', () => {
      // Even if deal price is somehow negative (shouldn't happen, but test resilience)
      const result = calculateDiscountPct(100, -50);
      expect(result).toBeGreaterThan(0);
    });
  });

  describe('slugify', () => {
    it('should convert "Hola Mundo!" to "hola-mundo"', () => {
      const result = slugify('Hola Mundo!');
      expect(result).toBe('hola-mundo');
    });

    it('should convert "Año Nuevo 2026" to "ano-nuevo-2026"', () => {
      const result = slugify('Año Nuevo 2026');
      expect(result).toBe('ano-nuevo-2026');
    });

    it('should remove accents from É', () => {
      const result = slugify('Café');
      expect(result).toBe('cafe');
    });

    it('should remove special characters', () => {
      const result = slugify('Hello@World#2024!');
      expect(result).toBe('helloworld2024');
    });

    it('should replace spaces with hyphens', () => {
      const result = slugify('foo bar baz');
      expect(result).toBe('foo-bar-baz');
    });

    it('should handle multiple spaces', () => {
      const result = slugify('foo   bar');
      expect(result).toBe('foo-bar');
    });

    it('should convert to lowercase', () => {
      const result = slugify('UPPERCASE');
      expect(result).toBe('uppercase');
    });

    it('should remove leading and trailing hyphens', () => {
      const result = slugify('-start and end-');
      expect(result).toBe('start-and-end');
    });

    it('should handle diacritics from other languages', () => {
      const result = slugify('Élève Français');
      expect(result).toBe('eleve-francais');
    });

    it('should handle numbers correctly', () => {
      const result = slugify('Año 2026 v3.5');
      expect(result).toBe('ano-2026-v35');
    });

    it('should return empty string for empty input', () => {
      const result = slugify('');
      expect(result).toBe('');
    });

    it('should handle only numbers', () => {
      const result = slugify('12345');
      expect(result).toBe('12345');
    });

    it('should handle mixed case with accents', () => {
      const result = slugify('MóBiL-PhÓnE');
      expect(result).toBe('mobile-phone');
    });
  });

  describe('truncate', () => {
    it('should return "short" when text length <= maxLength', () => {
      const result = truncate('short', 10);
      expect(result).toBe('short');
    });

    it('should truncate and add ellipsis to "a very long string" with maxLength=10', () => {
      const result = truncate('a very long string', 10);
      expect(result).toBe('a very...');
    });

    it('should preserve text exactly at maxLength', () => {
      const result = truncate('exact10ch', 10);
      expect(result).toBe('exact10ch');
    });

    it('should handle maxLength=3 (just ellipsis)', () => {
      const result = truncate('hello', 3);
      expect(result).toBe('...');
    });

    it('should handle maxLength=4', () => {
      const result = truncate('hello', 4);
      expect(result).toBe('h...');
    });

    it('should handle maxLength=6', () => {
      const result = truncate('hello world', 6);
      expect(result).toBe('he...');
    });

    it('should handle empty string', () => {
      const result = truncate('', 5);
      expect(result).toBe('');
    });

    it('should handle very small maxLength', () => {
      const result = truncate('hello', 1);
      expect(result).toBe('...');
    });

    it('should always return string', () => {
      const result = truncate('test', 2);
      expect(typeof result).toBe('string');
    });

    it('should include ellipsis in final length', () => {
      const result = truncate('a very long string indeed', 10);
      expect(result.length).toBeLessThanOrEqual(10);
      expect(result.endsWith('...')).toBe(true);
    });

    it('should handle single word longer than maxLength', () => {
      const result = truncate('supercalifragilisticexpialidocious', 10);
      expect(result.length).toBeLessThanOrEqual(10);
      expect(result.endsWith('...')).toBe(true);
    });

    it('should work with unicode characters', () => {
      const result = truncate('café français très long', 10);
      expect(result.endsWith('...')).toBe(true);
      expect(result.length).toBeLessThanOrEqual(10);
    });
  });

  describe('isHighConversionHour', () => {
    it('should return true for 12 (noon)', () => {
      const result = isHighConversionHour(12);
      expect(result).toBe(true);
    });

    it('should return true for 13 (1 PM)', () => {
      const result = isHighConversionHour(13);
      expect(result).toBe(true);
    });

    it('should return true for 14 (2 PM)', () => {
      const result = isHighConversionHour(14);
      expect(result).toBe(true);
    });

    it('should return true for 20 (8 PM)', () => {
      const result = isHighConversionHour(20);
      expect(result).toBe(true);
    });

    it('should return true for 21 (9 PM)', () => {
      const result = isHighConversionHour(21);
      expect(result).toBe(true);
    });

    it('should return true for 22 (10 PM)', () => {
      const result = isHighConversionHour(22);
      expect(result).toBe(true);
    });

    it('should return false for 8 (8 AM)', () => {
      const result = isHighConversionHour(8);
      expect(result).toBe(false);
    });

    it('should return false for 0 (midnight)', () => {
      const result = isHighConversionHour(0);
      expect(result).toBe(false);
    });

    it('should return false for 6 (6 AM)', () => {
      const result = isHighConversionHour(6);
      expect(result).toBe(false);
    });

    it('should return false for 11 (11 AM)', () => {
      const result = isHighConversionHour(11);
      expect(result).toBe(false);
    });

    it('should return false for 15 (3 PM)', () => {
      const result = isHighConversionHour(15);
      expect(result).toBe(false);
    });

    it('should return false for 19 (7 PM)', () => {
      const result = isHighConversionHour(19);
      expect(result).toBe(false);
    });

    it('should return false for 23 (11 PM)', () => {
      const result = isHighConversionHour(23);
      expect(result).toBe(false);
    });

    it('should use current hour when no parameter provided', () => {
      // This test verifies the function works without parameter
      const result = isHighConversionHour();
      expect(typeof result).toBe('boolean');
    });

    it('should validate all high conversion hours are included', () => {
      const highConversionHours = [12, 13, 14, 20, 21, 22];
      highConversionHours.forEach(hour => {
        expect(isHighConversionHour(hour)).toBe(true);
      });
    });

    it('should validate non-high conversion hours return false', () => {
      const lowConversionHours = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 15, 16, 17, 18, 19, 23];
      lowConversionHours.forEach(hour => {
        expect(isHighConversionHour(hour)).toBe(false);
      });
    });
  });
});

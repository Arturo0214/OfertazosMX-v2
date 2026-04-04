import { describe, it, expect, vi } from 'vitest';

// Mock nanoid
vi.mock('nanoid', () => ({
  customAlphabet: (alphabet: string, length: number) => {
    // Return a function that generates a predictable code for testing
    let callCount = 0;
    return () => {
      callCount++;
      // Generate a consistent test code of the right length
      const testCode = alphabet.repeat(Math.ceil(length / alphabet.length)).slice(0, length);
      return `test${callCount}`.padEnd(length, '0').slice(0, length);
    };
  },
}));

// Mock env
vi.mock('../src/lib/env', () => ({
  env: {
    SHORT_LINK_BASE_URL: 'http://test.local',
  },
}));

import { createShortCode, buildShortUrl, extractShortCode, appendUtmParams } from '../src/tracking/links';

describe('tracking/links.ts', () => {
  describe('createShortCode', () => {
    it('should generate a string', () => {
      const code = createShortCode();
      expect(typeof code).toBe('string');
    });

    it('should have length 6', () => {
      const code = createShortCode();
      expect(code).toHaveLength(6);
    });

    it('should contain only alphanumeric lowercase characters', () => {
      const code = createShortCode();
      expect(/^[a-z0-9]{6}$/.test(code)).toBe(true);
    });

    it('should generate unique codes on subsequent calls', () => {
      const code1 = createShortCode();
      const code2 = createShortCode();
      expect(code1).not.toBe(code2);
    });
  });

  describe('buildShortUrl', () => {
    it('should build correct URL with test code', () => {
      const url = buildShortUrl('abc123');
      expect(url).toBe('http://test.local/r/abc123');
    });

    it('should build correct URL with numeric code', () => {
      const url = buildShortUrl('123456');
      expect(url).toBe('http://test.local/r/123456');
    });

    it('should build correct URL with mixed alphanumeric', () => {
      const url = buildShortUrl('a1b2c3');
      expect(url).toBe('http://test.local/r/a1b2c3');
    });

    it('should handle empty code', () => {
      const url = buildShortUrl('');
      expect(url).toBe('http://test.local/r/');
    });

    it('should handle long codes', () => {
      const url = buildShortUrl('verylongcode');
      expect(url).toBe('http://test.local/r/verylongcode');
    });
  });

  describe('extractShortCode', () => {
    it('should extract code from valid short URL', () => {
      const code = extractShortCode('http://test.local/r/abc123');
      expect(code).toBe('abc123');
    });

    it('should extract code from valid short URL with numeric code', () => {
      const code = extractShortCode('http://test.local/r/123456');
      expect(code).toBe('123456');
    });

    it('should extract code from valid short URL with mixed alphanumeric', () => {
      const code = extractShortCode('http://test.local/r/a1b2c3');
      expect(code).toBe('a1b2c3');
    });

    it('should extract from different domain', () => {
      const code = extractShortCode('https://example.com/r/testcode');
      expect(code).toBe('testcode');
    });

    it('should return null for URL without /r/ pattern', () => {
      const code = extractShortCode('http://test.local/link/abc123');
      expect(code).toBeNull();
    });

    it('should return null for URL with /r/ but no code', () => {
      const code = extractShortCode('http://test.local/r/');
      expect(code).toBeNull();
    });

    it('should return null for empty string', () => {
      const code = extractShortCode('');
      expect(code).toBeNull();
    });

    it('should return null for URL with trailing slash', () => {
      const code = extractShortCode('http://test.local/r/abc123/');
      expect(code).toBeNull();
    });

    it('should return null for URL with query params after code', () => {
      const code = extractShortCode('http://test.local/r/abc123?foo=bar');
      expect(code).toBeNull();
    });

    it('should extract code with uppercase letters (if supported by pattern)', () => {
      const code = extractShortCode('http://test.local/r/abcDEF');
      expect(code).toBeNull(); // Pattern only allows lowercase
    });

    it('should return null for malformed URLs', () => {
      expect(extractShortCode('not a url')).toBeNull();
      expect(extractShortCode('http://')).toBeNull();
      expect(extractShortCode('/r/abc123')).toBeNull();
    });
  });

  describe('appendUtmParams', () => {
    it('should append UTM params with ? separator when no query params exist', () => {
      const url = 'https://example.com/product';
      const result = appendUtmParams(url, 'email', 'deal-123456789', 'amazon');
      expect(result).toContain('utm_source=ofertazosmx');
      expect(result).toContain('utm_medium=email');
      expect(result).toContain('utm_campaign=deal-1234');
      expect(result).toContain('utm_content=amazon');
      expect(result).toContain('?');
    });

    it('should use campaignId from first 8 chars of dealId', () => {
      const url = 'https://example.com/product';
      const result = appendUtmParams(url, 'sms', 'my-deal-id-9876543', 'amazon');
      expect(result).toContain('utm_campaign=my-deal-');
    });

    it('should append UTM params with & separator when ? already exists', () => {
      const url = 'https://example.com/product?ref=test';
      const result = appendUtmParams(url, 'sms', 'deal-123456789', 'mercadolibre');
      expect(result).toContain('?ref=test&');
      expect(result).toContain('utm_source=ofertazosmx');
      expect(result).toContain('utm_medium=sms');
      expect(result).toContain('utm_campaign=deal-1234');
      expect(result).toContain('utm_content=mercadolibre');
    });

    it('should work with different channels', () => {
      const url = 'https://example.com/product';
      const channels = ['email', 'sms', 'whatsapp', 'telegram', 'tiktok'];

      channels.forEach(channel => {
        const result = appendUtmParams(url, channel, 'deal-123456789', 'walmart');
        expect(result).toContain(`utm_medium=${channel}`);
      });
    });

    it('should work with different retailers', () => {
      const url = 'https://example.com/product';
      const retailers = ['amazon', 'mercadolibre', 'walmart', 'liverpool'];

      retailers.forEach(retailer => {
        const result = appendUtmParams(url, 'email', 'deal-123456789', retailer);
        expect(result).toContain(`utm_content=${retailer}`);
      });
    });

    it('should preserve existing params', () => {
      const url = 'https://example.com/product?foo=bar&baz=qux';
      const result = appendUtmParams(url, 'email', 'deal-123456789', 'amazon');
      expect(result).toContain('foo=bar');
      expect(result).toContain('baz=qux');
    });

    it('should handle URL with multiple existing params', () => {
      const url = 'https://example.com/product?p1=v1&p2=v2&p3=v3';
      const result = appendUtmParams(url, 'sms', 'deal-987654321', 'amazon');
      expect(result).toContain('p1=v1&p2=v2&p3=v3');
      expect(result).toContain('utm_source=ofertazosmx');
    });

    it('should handle short dealIds gracefully', () => {
      const url = 'https://example.com/product';
      const result = appendUtmParams(url, 'email', 'short', 'amazon');
      expect(result).toContain('utm_campaign=short');
    });

    it('should always use ofertazosmx as utm_source', () => {
      const url = 'https://example.com/product';
      const result = appendUtmParams(url, 'telegram', 'deal-abc123def', 'mercadolibre');
      expect(result).toContain('utm_source=ofertazosmx');
    });

    it('should return valid URL string', () => {
      const url = 'https://example.com/product';
      const result = appendUtmParams(url, 'email', 'deal-123456789', 'amazon');
      expect(typeof result).toBe('string');
      expect(result.startsWith('https://example.com')).toBe(true);
    });
  });
});

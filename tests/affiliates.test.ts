import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock env with affiliate IDs
vi.mock('../src/lib/env', () => ({
  env: {
    AMAZON_ASSOCIATE_TAG: 'test-tag-20',
    MERCADOLIBRE_PARTNER_ID: 'test-partner-id',
    WALMART_AFFILIATE_ID: 'test-walmart-id',
  },
}));

import { injectAffiliateTag } from '../src/tracking/affiliates';

describe('tracking/affiliates.ts', () => {
  describe('injectAffiliateTag', () => {
    describe('amazon', () => {
      it('should add amazon associate tag parameter', () => {
        const url = 'https://amazon.com/product';
        const result = injectAffiliateTag(url, 'amazon');
        expect(result).toContain('tag=test-tag-20');
      });

      it('should add tag param with ? when no query params exist', () => {
        const url = 'https://amazon.com/product/abc123';
        const result = injectAffiliateTag(url, 'amazon');
        expect(result).toContain('?tag=test-tag-20');
      });

      it('should add tag param with & when query params exist', () => {
        const url = 'https://amazon.com/product?ref=test';
        const result = injectAffiliateTag(url, 'amazon');
        expect(result).toContain('ref=test&tag=test-tag-20');
      });

      it('should preserve existing URL structure', () => {
        const url = 'https://www.amazon.com/s?k=laptop';
        const result = injectAffiliateTag(url, 'amazon');
        expect(result).toContain('https://www.amazon.com/s?k=laptop');
        expect(result).toContain('tag=test-tag-20');
      });
    });

    describe('mercadolibre', () => {
      it('should add mercadolibre partner parameters', () => {
        const url = 'https://mercadolibre.com/product';
        const result = injectAffiliateTag(url, 'mercadolibre');
        expect(result).toContain('matt_tool=test-partner-id');
        expect(result).toContain('matt_word=ofertazosmx');
      });

      it('should add matt_tool and matt_word with ? when no query params', () => {
        const url = 'https://mercadolibre.com.mx/product/abc123';
        const result = injectAffiliateTag(url, 'mercadolibre');
        expect(result).toContain('?');
        expect(result).toContain('matt_tool=test-partner-id');
        expect(result).toContain('matt_word=ofertazosmx');
      });

      it('should add matt params with & when query params exist', () => {
        const url = 'https://mercadolibre.com.mx/search?q=phone';
        const result = injectAffiliateTag(url, 'mercadolibre');
        expect(result).toContain('q=phone');
        expect(result).toContain('matt_tool=test-partner-id');
        expect(result).toContain('matt_word=ofertazosmx');
      });

      it('should have fixed matt_word value', () => {
        const url = 'https://mercadolibre.com/product';
        const result = injectAffiliateTag(url, 'mercadolibre');
        expect(result).toContain('matt_word=ofertazosmx');
      });
    });

    describe('walmart', () => {
      it('should add walmart affiliate ID parameter', () => {
        const url = 'https://walmart.com/product';
        const result = injectAffiliateTag(url, 'walmart');
        expect(result).toContain('afid=test-walmart-id');
      });

      it('should add afid param with ? when no query params exist', () => {
        const url = 'https://walmart.com/ip/abc123';
        const result = injectAffiliateTag(url, 'walmart');
        expect(result).toContain('?afid=test-walmart-id');
      });

      it('should add afid param with & when query params exist', () => {
        const url = 'https://walmart.com/ip/abc?sort=price';
        const result = injectAffiliateTag(url, 'walmart');
        expect(result).toContain('sort=price');
        expect(result).toContain('afid=test-walmart-id');
      });

      it('should preserve walmart URL structure', () => {
        const url = 'https://walmart.com/search?q=laptop&sort=price_low';
        const result = injectAffiliateTag(url, 'walmart');
        expect(result).toContain('walmart.com/search');
        expect(result).toContain('afid=test-walmart-id');
      });
    });

    describe('unknown retailers', () => {
      it('should return unchanged URL for unknown retailer', () => {
        const url = 'https://example.com/product';
        const result = injectAffiliateTag(url, 'unknown');
        expect(result).toBe(url);
      });

      it('should return unchanged URL for default case', () => {
        const url = 'https://ebay.com/product';
        const result = injectAffiliateTag(url, 'ebay');
        expect(result).toBe(url);
      });

      it('should return unchanged URL for empty string retailer', () => {
        const url = 'https://example.com/product';
        const result = injectAffiliateTag(url, '');
        expect(result).toBe(url);
      });

      it('should return unchanged URL for case mismatch', () => {
        const url = 'https://example.com/product';
        const result = injectAffiliateTag(url, 'Amazon');
        expect(result).toBe(url);
      });

      it('should handle typos gracefully', () => {
        const url = 'https://example.com/product';
        const result = injectAffiliateTag(url, 'amazone');
        expect(result).toBe(url);
      });
    });

    describe('edge cases', () => {
      it('should handle URL with fragment', () => {
        const url = 'https://amazon.com/product#reviews';
        const result = injectAffiliateTag(url, 'amazon');
        expect(result).toContain('tag=test-tag-20');
      });

      it('should handle URL with port number', () => {
        const url = 'https://amazon.com:443/product';
        const result = injectAffiliateTag(url, 'amazon');
        expect(result).toContain('tag=test-tag-20');
      });

      it('should handle encoded special characters', () => {
        const url = 'https://amazon.com/product?name=test%20product';
        const result = injectAffiliateTag(url, 'amazon');
        expect(result).toContain('name=test%20product');
        expect(result).toContain('tag=test-tag-20');
      });

      it('should return valid URL string', () => {
        const url = 'https://amazon.com/product';
        const result = injectAffiliateTag(url, 'amazon');
        expect(typeof result).toBe('string');
        expect(result.startsWith('https://')).toBe(true);
      });

      it('should work with international domains', () => {
        const url = 'https://amazon.com.mx/product';
        const result = injectAffiliateTag(url, 'amazon');
        expect(result).toContain('amazon.com.mx');
        expect(result).toContain('tag=test-tag-20');
      });
    });

    describe('consistency', () => {
      it('amazon should always use the same tag value', () => {
        const url1 = 'https://amazon.com/p1';
        const url2 = 'https://amazon.com/p2';
        const result1 = injectAffiliateTag(url1, 'amazon');
        const result2 = injectAffiliateTag(url2, 'amazon');
        expect(result1).toContain('tag=test-tag-20');
        expect(result2).toContain('tag=test-tag-20');
      });

      it('mercadolibre should always use the same partner values', () => {
        const url1 = 'https://mercadolibre.com/p1';
        const url2 = 'https://mercadolibre.com/p2';
        const result1 = injectAffiliateTag(url1, 'mercadolibre');
        const result2 = injectAffiliateTag(url2, 'mercadolibre');
        expect(result1).toContain('matt_tool=test-partner-id');
        expect(result1).toContain('matt_word=ofertazosmx');
        expect(result2).toContain('matt_tool=test-partner-id');
        expect(result2).toContain('matt_word=ofertazosmx');
      });

      it('walmart should always use the same affiliate ID', () => {
        const url1 = 'https://walmart.com/p1';
        const url2 = 'https://walmart.com/p2';
        const result1 = injectAffiliateTag(url1, 'walmart');
        const result2 = injectAffiliateTag(url2, 'walmart');
        expect(result1).toContain('afid=test-walmart-id');
        expect(result2).toContain('afid=test-walmart-id');
      });
    });
  });
});

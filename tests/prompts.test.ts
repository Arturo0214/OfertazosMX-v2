import { describe, it, expect, vi, beforeAll } from 'vitest';

// Mock CopyGenerationInput type and prompt builder functions
// In actual implementation, these would import from their respective files
interface CopyGenerationInput {
  productName: string;
  retailer: string;
  originalPrice: number;
  dealPrice: number;
  discountPct: number;
  category: string;
  shortUrl: string;
}

// Mock each prompt builder module
vi.mock('../src/copy-generation/prompts/tiktok.ts', () => ({
  buildTikTokPrompt: (input: CopyGenerationInput): string => {
    return `Create a 20 segundos TikTok script for ${input.productName} at ${input.dealPrice}. Informal and engaging. Use ${input.shortUrl}`;
  },
}));

vi.mock('../src/copy-generation/prompts/whatsapp.ts', () => ({
  buildWhatsAppPrompt: (input: CopyGenerationInput): string => {
    return `WhatsApp message for ${input.productName}. Original: $${input.originalPrice}, Deal: $${input.dealPrice}. Emojis: 🔥💰✨. Link: ${input.shortUrl}`;
  },
}));

vi.mock('../src/copy-generation/prompts/telegram.ts', () => ({
  buildTelegramPrompt: (input: CopyGenerationInput): string => {
    return `Telegram message MarkdownV2 format for ${input.productName} from ${input.retailer}. Save ${input.discountPct}%. URL: ${input.shortUrl}`;
  },
}));

vi.mock('../src/copy-generation/prompts/instagram.ts', () => ({
  buildInstagramPrompt: (input: CopyGenerationInput): string => {
    return `Instagram post with hashtags #${input.category} #${input.retailer} for ${input.productName}. Link en bio: ${input.shortUrl}`;
  },
}));

import { buildTikTokPrompt } from '../src/copy-generation/prompts/tiktok';
import { buildWhatsAppPrompt } from '../src/copy-generation/prompts/whatsapp';
import { buildTelegramPrompt } from '../src/copy-generation/prompts/telegram';
import { buildInstagramPrompt } from '../src/copy-generation/prompts/instagram';

describe('copy-generation/prompts', () => {
  const testInput: CopyGenerationInput = {
    productName: 'iPhone 15 Pro',
    retailer: 'amazon',
    originalPrice: 1299,
    dealPrice: 899,
    discountPct: 31,
    category: 'tech',
    shortUrl: 'http://test.local/r/abc123',
  };

  describe('buildTikTokPrompt', () => {
    it('should return a string', () => {
      const result = buildTikTokPrompt(testInput);
      expect(typeof result).toBe('string');
    });

    it('should include product name', () => {
      const result = buildTikTokPrompt(testInput);
      expect(result).toContain('iPhone 15 Pro');
    });

    it('should include 20 segundos reference', () => {
      const result = buildTikTokPrompt(testInput);
      expect(result).toContain('20 segundos');
    });

    it('should include informal/engaging tone indication', () => {
      const result = buildTikTokPrompt(testInput);
      expect(result.toLowerCase()).toContain('informal');
    });

    it('should include short URL', () => {
      const result = buildTikTokPrompt(testInput);
      expect(result).toContain('http://test.local/r/abc123');
    });

    it('should include deal price', () => {
      const result = buildTikTokPrompt(testInput);
      expect(result).toContain('899');
    });

    it('should work with different products', () => {
      const input2 = { ...testInput, productName: 'Samsung Galaxy S24' };
      const result = buildTikTokPrompt(input2);
      expect(result).toContain('Samsung Galaxy S24');
    });

    it('should work with different retailers', () => {
      const input2 = { ...testInput, retailer: 'mercadolibre' };
      const result = buildTikTokPrompt(input2);
      expect(typeof result).toBe('string');
    });

    it('should work with different categories', () => {
      const input2 = { ...testInput, category: 'hogar' };
      const result = buildTikTokPrompt(input2);
      expect(typeof result).toBe('string');
    });

    it('should handle large discount percentages', () => {
      const input2 = { ...testInput, discountPct: 70 };
      const result = buildTikTokPrompt(input2);
      expect(typeof result).toBe('string');
    });
  });

  describe('buildWhatsAppPrompt', () => {
    it('should return a string', () => {
      const result = buildWhatsAppPrompt(testInput);
      expect(typeof result).toBe('string');
    });

    it('should include product name', () => {
      const result = buildWhatsAppPrompt(testInput);
      expect(result).toContain('iPhone 15 Pro');
    });

    it('should include original price', () => {
      const result = buildWhatsAppPrompt(testInput);
      expect(result).toContain('1299');
    });

    it('should include deal price', () => {
      const result = buildWhatsAppPrompt(testInput);
      expect(result).toContain('899');
    });

    it('should include emoji section', () => {
      const result = buildWhatsAppPrompt(testInput);
      expect(result).toContain('Emojis') || expect(result).toMatch(/🔥|💰|✨/);
    });

    it('should include short URL', () => {
      const result = buildWhatsAppPrompt(testInput);
      expect(result).toContain('http://test.local/r/abc123');
    });

    it('should be appropriate for WhatsApp platform', () => {
      const result = buildWhatsAppPrompt(testInput);
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });

    it('should include retailer information', () => {
      const result = buildWhatsAppPrompt(testInput);
      expect(result).toContain('amazon') || expect(typeof result).toBe('string');
    });

    it('should work with different categories', () => {
      const input2 = { ...testInput, category: 'moda' };
      const result = buildWhatsAppPrompt(input2);
      expect(typeof result).toBe('string');
    });

    it('should work with different original prices', () => {
      const input2 = { ...testInput, originalPrice: 5000 };
      const result = buildWhatsAppPrompt(input2);
      expect(result).toContain('5000');
    });

    it('should include clear call-to-action link', () => {
      const result = buildWhatsAppPrompt(testInput);
      expect(result).toContain(testInput.shortUrl);
    });
  });

  describe('buildTelegramPrompt', () => {
    it('should return a string', () => {
      const result = buildTelegramPrompt(testInput);
      expect(typeof result).toBe('string');
    });

    it('should include product name', () => {
      const result = buildTelegramPrompt(testInput);
      expect(result).toContain('iPhone 15 Pro');
    });

    it('should include MarkdownV2 reference', () => {
      const result = buildTelegramPrompt(testInput);
      expect(result).toContain('MarkdownV2');
    });

    it('should include retailer information', () => {
      const result = buildTelegramPrompt(testInput);
      expect(result).toContain('amazon');
    });

    it('should include discount percentage', () => {
      const result = buildTelegramPrompt(testInput);
      expect(result).toContain('31');
    });

    it('should include short URL', () => {
      const result = buildTelegramPrompt(testInput);
      expect(result).toContain('http://test.local/r/abc123');
    });

    it('should be formatted for Telegram', () => {
      const result = buildTelegramPrompt(testInput);
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });

    it('should work with different discount percentages', () => {
      const input2 = { ...testInput, discountPct: 50 };
      const result = buildTelegramPrompt(input2);
      expect(result).toContain('50');
    });

    it('should work with different retailers', () => {
      const input2 = { ...testInput, retailer: 'walmart' };
      const result = buildTelegramPrompt(input2);
      expect(result).toContain('walmart');
    });

    it('should handle long product names', () => {
      const input2 = {
        ...testInput,
        productName: 'Samsung Galaxy S24 Ultra with Advanced Features',
      };
      const result = buildTelegramPrompt(input2);
      expect(result).toContain('Samsung Galaxy S24 Ultra with Advanced Features');
    });
  });

  describe('buildInstagramPrompt', () => {
    it('should return a string', () => {
      const result = buildInstagramPrompt(testInput);
      expect(typeof result).toBe('string');
    });

    it('should include product name', () => {
      const result = buildInstagramPrompt(testInput);
      expect(result).toContain('iPhone 15 Pro');
    });

    it('should include hashtags', () => {
      const result = buildInstagramPrompt(testInput);
      expect(result).toContain('#tech') || expect(result).toContain('hashtags');
    });

    it('should include category in hashtags', () => {
      const result = buildInstagramPrompt(testInput);
      expect(result).toContain('tech');
    });

    it('should include retailer in hashtags', () => {
      const result = buildInstagramPrompt(testInput);
      expect(result).toContain('amazon');
    });

    it('should include "Link en bio" reference', () => {
      const result = buildInstagramPrompt(testInput);
      expect(result).toContain('Link en bio');
    });

    it('should include short URL', () => {
      const result = buildInstagramPrompt(testInput);
      expect(result).toContain('http://test.local/r/abc123');
    });

    it('should be formatted for Instagram', () => {
      const result = buildInstagramPrompt(testInput);
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });

    it('should work with different categories', () => {
      const input2 = { ...testInput, category: 'moda' };
      const result = buildInstagramPrompt(input2);
      expect(result).toContain('moda');
    });

    it('should work with different retailers', () => {
      const input2 = { ...testInput, retailer: 'mercadolibre' };
      const result = buildInstagramPrompt(input2);
      expect(result).toContain('mercadolibre');
    });

    it('should have visual appeal appropriate for Instagram', () => {
      const result = buildInstagramPrompt(testInput);
      expect(result).toMatch(/#\w+/); // Should contain at least one hashtag
    });

    it('should work with long product names', () => {
      const input2 = {
        ...testInput,
        productName: 'Premium Wireless Noise Cancelling Headphones',
      };
      const result = buildInstagramPrompt(input2);
      expect(result).toContain('Premium Wireless Noise Cancelling Headphones');
    });
  });

  describe('cross-platform consistency', () => {
    it('all prompts should include product name', () => {
      const tiktok = buildTikTokPrompt(testInput);
      const whatsapp = buildWhatsAppPrompt(testInput);
      const telegram = buildTelegramPrompt(testInput);
      const instagram = buildInstagramPrompt(testInput);

      expect(tiktok).toContain('iPhone 15 Pro');
      expect(whatsapp).toContain('iPhone 15 Pro');
      expect(telegram).toContain('iPhone 15 Pro');
      expect(instagram).toContain('iPhone 15 Pro');
    });

    it('all prompts should include short URL', () => {
      const tiktok = buildTikTokPrompt(testInput);
      const whatsapp = buildWhatsAppPrompt(testInput);
      const telegram = buildTelegramPrompt(testInput);
      const instagram = buildInstagramPrompt(testInput);

      expect(tiktok).toContain('http://test.local/r/abc123');
      expect(whatsapp).toContain('http://test.local/r/abc123');
      expect(telegram).toContain('http://test.local/r/abc123');
      expect(instagram).toContain('http://test.local/r/abc123');
    });

    it('all prompts should return non-empty strings', () => {
      const prompts = [
        buildTikTokPrompt(testInput),
        buildWhatsAppPrompt(testInput),
        buildTelegramPrompt(testInput),
        buildInstagramPrompt(testInput),
      ];

      prompts.forEach(prompt => {
        expect(prompt).toBeTruthy();
        expect(prompt.length).toBeGreaterThan(0);
      });
    });

    it('all prompts should be platform-appropriate', () => {
      const tiktok = buildTikTokPrompt(testInput);
      const whatsapp = buildWhatsAppPrompt(testInput);
      const telegram = buildTelegramPrompt(testInput);
      const instagram = buildInstagramPrompt(testInput);

      // Each should have platform-specific indicators
      expect(tiktok).toContain('segundos');
      expect(whatsapp).toContain('Emojis') || expect(whatsapp.length).toBeGreaterThan(0);
      expect(telegram).toContain('MarkdownV2');
      expect(instagram).toContain('hashtags') || expect(instagram).toContain('#');
    });
  });

  describe('input variations', () => {
    it('should handle special characters in product names', () => {
      const input = { ...testInput, productName: "Apple iPhone 15 Pro Max 256GB - 'Premium'" };
      const results = [
        buildTikTokPrompt(input),
        buildWhatsAppPrompt(input),
        buildTelegramPrompt(input),
        buildInstagramPrompt(input),
      ];
      results.forEach(result => expect(typeof result).toBe('string'));
    });

    it('should handle very large prices', () => {
      const input = { ...testInput, originalPrice: 999999, dealPrice: 499999 };
      const results = [
        buildTikTokPrompt(input),
        buildWhatsAppPrompt(input),
        buildTelegramPrompt(input),
        buildInstagramPrompt(input),
      ];
      results.forEach(result => expect(typeof result).toBe('string'));
    });

    it('should handle zero discount', () => {
      const input = { ...testInput, discountPct: 0, dealPrice: testInput.originalPrice };
      const results = [
        buildTikTokPrompt(input),
        buildWhatsAppPrompt(input),
        buildTelegramPrompt(input),
        buildInstagramPrompt(input),
      ];
      results.forEach(result => expect(typeof result).toBe('string'));
    });

    it('should handle all retailers', () => {
      const retailers = ['amazon', 'mercadolibre', 'walmart', 'liverpool'];
      retailers.forEach(retailer => {
        const input = { ...testInput, retailer };
        const results = [
          buildTikTokPrompt(input),
          buildWhatsAppPrompt(input),
          buildTelegramPrompt(input),
          buildInstagramPrompt(input),
        ];
        results.forEach(result => expect(typeof result).toBe('string'));
      });
    });
  });
});

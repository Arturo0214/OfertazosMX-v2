import dotenv from 'dotenv';
dotenv.config();

import { generateAllCopies } from '../src/copy-generation/claude.js';
import type { CopyGenerationInput } from '../src/copy-generation/types.js';

async function main() {
  console.log('Testing copy generation with Claude API...\n');

  const testInput: CopyGenerationInput = {
    productName: 'Apple AirPods Pro (2da generacion) con estuche MagSafe USB-C',
    retailer: 'Amazon MX',
    originalPrice: 4999,
    dealPrice: 2999,
    discountPct: 40,
    category: 'tech',
    shortUrl: 'https://ofz.mx/r/abc123',
  };

  console.log(`Product: ${testInput.productName}`);
  console.log(`Price: $${testInput.originalPrice} → $${testInput.dealPrice} (${testInput.discountPct}% off)\n`);

  const { copy, tokensUsed } = await generateAllCopies(testInput);

  console.log('=== TikTok Script ===');
  console.log(`Hook: ${copy.tiktok.hookLine}`);
  console.log(`Script: ${copy.tiktok.script}\n`);

  console.log('=== WhatsApp ===');
  console.log(`${copy.whatsapp}\n`);

  console.log('=== Telegram ===');
  console.log(`${copy.telegram}\n`);

  console.log('=== Instagram ===');
  console.log(`${copy.instagram}\n`);

  console.log(`Tokens used: ${tokensUsed}`);
}

main().catch(console.error);

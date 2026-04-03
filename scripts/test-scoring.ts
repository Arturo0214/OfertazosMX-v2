import { scoreDeal } from '../src/scoring/engine.js';

async function main() {
  console.log('Testing scoring engine...\n');

  const testCases = [
    { label: 'Great tech deal (60% off)', discountPct: 60, category: 'tech', retailer: 'amazon' },
    { label: 'Mediocre deal (15% off)', discountPct: 15, category: 'otros', retailer: 'walmart' },
    { label: 'Good hogar deal (45% off)', discountPct: 45, category: 'hogar', retailer: 'liverpool' },
    { label: 'Amazing ML deal (80% off)', discountPct: 80, category: 'tech', retailer: 'mercadolibre' },
    { label: 'Tiny discount (5% off)', discountPct: 5, category: 'libros', retailer: 'amazon' },
  ];

  for (const tc of testCases) {
    const breakdown = await scoreDeal(tc.discountPct, tc.category, tc.retailer);
    const status = breakdown.total >= 80 ? 'PUBLISH' : breakdown.total >= 40 ? 'SAVE' : 'DISCARD';

    console.log(`${tc.label}:`);
    console.log(`  Discount: ${breakdown.discountScore}/40`);
    console.log(`  Category: ${breakdown.categoryScore}/25`);
    console.log(`  Retailer: ${breakdown.retailerScore}/20`);
    console.log(`  Historical: ${breakdown.historicalScore}/15`);
    console.log(`  TOTAL: ${breakdown.total}/100 → ${status}`);
    console.log('');
  }
}

main().catch(console.error);

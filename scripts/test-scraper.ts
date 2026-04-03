import dotenv from 'dotenv';
dotenv.config();

import { AmazonScraper } from '../src/scrapers/amazon.js';
import { WalmartScraper } from '../src/scrapers/walmart.js';
import { MercadoLibreScraper } from '../src/scrapers/mercadolibre.js';
import { LiverpoolScraper } from '../src/scrapers/liverpool.js';

const scrapers: Record<string, () => InstanceType<typeof AmazonScraper>> = {
  amazon: () => new AmazonScraper(),
  walmart: () => new WalmartScraper(),
  mercadolibre: () => new MercadoLibreScraper(),
  liverpool: () => new LiverpoolScraper(),
};

async function main() {
  const retailer = process.argv[2] ?? process.argv.find((a) => a.startsWith('--retailer='))?.split('=')[1] ?? 'mercadolibre';

  const factory = scrapers[retailer];
  if (!factory) {
    console.error(`Unknown retailer: ${retailer}. Available: ${Object.keys(scrapers).join(', ')}`);
    process.exit(1);
  }

  console.log(`Testing ${retailer} scraper...`);
  const scraper = factory();
  const result = await scraper.scrape();

  console.log(`\nResults for ${retailer}:`);
  console.log(`  Deals found: ${result.deals.length}`);
  console.log(`  Errors: ${result.errors.length}`);
  console.log(`  Duration: ${result.durationMs}ms`);

  if (result.deals.length > 0) {
    console.log('\nSample deals:');
    for (const deal of result.deals.slice(0, 5)) {
      console.log(`  - ${deal.productName}`);
      console.log(`    $${deal.originalPrice} → $${deal.dealPrice} (${Math.round(((deal.originalPrice - deal.dealPrice) / deal.originalPrice) * 100)}% off)`);
      console.log(`    Category: ${deal.category}`);
    }
  }

  if (result.errors.length > 0) {
    console.log('\nErrors:');
    for (const err of result.errors) {
      console.log(`  - ${err}`);
    }
  }
}

main().catch(console.error);

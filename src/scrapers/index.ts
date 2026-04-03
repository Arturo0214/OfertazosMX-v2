import type { AllScrapersResult, ScraperResult } from './types.js';
import { AmazonScraper } from './amazon.js';
import { WalmartScraper } from './walmart.js';
import { MercadoLibreScraper } from './mercadolibre.js';
import { LiverpoolScraper } from './liverpool.js';
import { createChildLogger } from '../shared/logger.js';

const log = createChildLogger('scrapers');

export async function runAllScrapers(): Promise<AllScrapersResult> {
  const start = Date.now();
  log.info('Starting all scrapers');

  const scrapers = [
    new MercadoLibreScraper(),
    new AmazonScraper(),
    new WalmartScraper(),
    new LiverpoolScraper(),
  ];

  const results = await Promise.allSettled(
    scrapers.map((s) => s.scrape()),
  );

  const allDeals: AllScrapersResult['deals'] = [];
  const allErrors: string[] = [];
  const retailerResults: AllScrapersResult['retailerResults'] = {};

  for (const result of results) {
    if (result.status === 'fulfilled') {
      const r: ScraperResult = result.value;
      allDeals.push(...r.deals);
      allErrors.push(...r.errors);
      retailerResults[r.retailer] = { count: r.deals.length, errors: r.errors };
    } else {
      allErrors.push(`Scraper failed: ${String(result.reason)}`);
    }
  }

  const totalDurationMs = Date.now() - start;
  log.info(
    { totalDeals: allDeals.length, totalErrors: allErrors.length, totalDurationMs },
    'All scrapers complete',
  );

  return { deals: allDeals, errors: allErrors, totalDurationMs, retailerResults };
}

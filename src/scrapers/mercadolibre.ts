import { BaseScraper } from './base-scraper.js';
import type { RawDeal, ScraperResult } from './types.js';
import { SCRAPING } from '../config/constants.js';

interface MLSearchResult {
  results: Array<{
    id: string;
    title: string;
    price: number;
    original_price: number | null;
    thumbnail: string;
    permalink: string;
    category_id: string;
    deal_ids?: string[];
  }>;
  paging: {
    total: number;
    offset: number;
    limit: number;
  };
}

interface MLCategoryResult {
  id: string;
  name: string;
  path_from_root: Array<{ id: string; name: string }>;
}

const CATEGORY_MAP: Record<string, string> = {
  MLM1648: 'tech',
  MLM1051: 'tech',
  MLM1574: 'hogar',
  MLM1276: 'deportes',
  MLM1430: 'moda',
  MLM1246: 'belleza',
  MLM1132: 'juguetes',
};

export class MercadoLibreScraper extends BaseScraper {
  constructor() {
    super('mercadolibre', SCRAPING.MERCADOLIBRE_DELAY_MS);
  }

  async scrape(): Promise<ScraperResult> {
    const start = Date.now();
    const deals: RawDeal[] = [];
    const errors: string[] = [];

    try {
      // Fetch deals from search endpoint
      const searchUrls = [
        'https://api.mercadolibre.com/sites/MLM/search?deal_ids=all&limit=50',
        'https://api.mercadolibre.com/sites/MLM/search?sort=relevance&has_deals=yes&limit=50',
      ];

      for (const url of searchUrls) {
        try {
          const data = await this.fetchJson<MLSearchResult>(url);
          for (const item of data.results) {
            if (!item.original_price || item.original_price <= item.price) continue;

            const category = await this.resolveCategory(item.category_id);
            deals.push({
              externalId: item.id,
              retailer: 'mercadolibre',
              productName: item.title,
              category,
              originalPrice: item.original_price,
              dealPrice: item.price,
              imageUrl: item.thumbnail.replace('-I.jpg', '-O.jpg'),
              productUrl: item.permalink,
              scrapedAt: new Date(),
            });
          }
          await this.delay();
        } catch (err) {
          errors.push(`ML search error: ${String(err)}`);
        }
      }
    } catch (err) {
      errors.push(`ML scraper error: ${String(err)}`);
    }

    this.log.info({ dealsFound: deals.length, errors: errors.length }, 'ML scrape complete');
    return { retailer: 'mercadolibre', deals, errors, durationMs: Date.now() - start };
  }

  private categoryCache = new Map<string, string>();

  private async resolveCategory(categoryId: string): Promise<string> {
    // Check direct map first
    if (CATEGORY_MAP[categoryId]) return CATEGORY_MAP[categoryId]!;
    if (this.categoryCache.has(categoryId)) return this.categoryCache.get(categoryId)!;

    try {
      const data = await this.fetchJson<MLCategoryResult>(
        `https://api.mercadolibre.com/categories/${categoryId}`,
      );
      // Check root category
      const rootId = data.path_from_root[0]?.id;
      const resolved = (rootId && CATEGORY_MAP[rootId]) ?? 'otros';
      this.categoryCache.set(categoryId, resolved);
      return resolved;
    } catch {
      return 'otros';
    }
  }
}

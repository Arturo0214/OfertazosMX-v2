import * as cheerio from 'cheerio';
import { BaseScraper } from './base-scraper.js';
import type { RawDeal, ScraperResult } from './types.js';
import { SCRAPING } from '../config/constants.js';
import { RETAILERS } from '../config/retailers.js';

export class WalmartScraper extends BaseScraper {
  constructor() {
    super('walmart', SCRAPING.WALMART_DELAY_MS);
  }

  async scrape(): Promise<ScraperResult> {
    const start = Date.now();
    const deals: RawDeal[] = [];
    const errors: string[] = [];
    const config = RETAILERS['walmart']!;

    for (const url of config.dealUrls) {
      try {
        const html = await this.fetchHtml(url);
        const $ = cheerio.load(html);

        // Walmart MX uses various product card selectors
        const productCards = $('[data-testid="product-card"], .product-card, article[class*="product"]');

        productCards.each((_i, el) => {
          try {
            const $el = $(el);
            const name = $el.find('[data-testid="product-title"], .product-title, h3, h4').first().text().trim();
            if (!name) return;

            const priceText = $el.find('[data-testid="current-price"], .current-price, .price-main').first().text().trim();
            const originalPriceText = $el.find('[data-testid="was-price"], .was-price, .price-was, s, del').first().text().trim();

            const dealPrice = this.parsePrice(priceText);
            const originalPrice = this.parsePrice(originalPriceText);
            if (!dealPrice || !originalPrice || originalPrice <= dealPrice) return;

            const imageUrl = $el.find('img').first().attr('src') ?? '';
            const link = $el.find('a').first().attr('href') ?? '';
            const productUrl = link.startsWith('http') ? link : `https://www.walmart.com.mx${link}`;

            // Extract ID from URL
            const idMatch = productUrl.match(/\/(\d{9,})/);
            const externalId = idMatch?.[1] ?? `wm-${Date.now()}-${_i}`;

            deals.push({
              externalId,
              retailer: 'walmart',
              productName: name,
              category: this.inferCategory(name),
              originalPrice,
              dealPrice,
              imageUrl,
              productUrl,
              scrapedAt: new Date(),
            });
          } catch {
            // Skip individual parse errors
          }
        });

        await this.delay();
      } catch (err) {
        errors.push(`Walmart page error (${url}): ${String(err)}`);
      }
    }

    this.log.info({ dealsFound: deals.length, errors: errors.length }, 'Walmart scrape complete');
    return { retailer: 'walmart', deals, errors, durationMs: Date.now() - start };
  }

  private parsePrice(text: string): number | null {
    const cleaned = text.replace(/[^0-9.,]/g, '').replace(/,/g, '');
    const num = parseFloat(cleaned);
    return isNaN(num) ? null : num;
  }

  private inferCategory(name: string): string {
    const lower = name.toLowerCase();
    if (/laptop|tablet|celular|smart|watch|monitor|tv|pantalla|audifonos|bocina|camara/.test(lower)) return 'tech';
    if (/cocina|hogar|almohada|colchon|aspiradora|licuadora|refrigerador|lavadora|microondas/.test(lower)) return 'hogar';
    if (/zapato|tenis|ropa|playera|pantalon|vestido/.test(lower)) return 'moda';
    if (/crema|shampoo|perfume|maquillaje/.test(lower)) return 'belleza';
    if (/balon|pesa|bicicleta|deporte/.test(lower)) return 'deportes';
    if (/juguete|lego|muneca/.test(lower)) return 'juguetes';
    return 'otros';
  }
}

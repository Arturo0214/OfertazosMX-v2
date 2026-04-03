import * as cheerio from 'cheerio';
import { BaseScraper } from './base-scraper.js';
import type { RawDeal, ScraperResult } from './types.js';
import { SCRAPING } from '../config/constants.js';
import { RETAILERS } from '../config/retailers.js';

export class AmazonScraper extends BaseScraper {
  constructor() {
    super('amazon', SCRAPING.AMAZON_DELAY_MS);
  }

  async scrape(): Promise<ScraperResult> {
    const start = Date.now();
    const deals: RawDeal[] = [];
    const errors: string[] = [];
    const config = RETAILERS['amazon']!;

    for (const url of config.dealUrls) {
      try {
        const html = await this.fetchHtml(url);
        const $ = cheerio.load(html);
        const pageDealElements = $('[data-deal-id], .dealContainer, .DealGridItem-module__dealItemDisplayGrid_aAnbM');

        pageDealElements.each((_i, el) => {
          try {
            const $el = $(el);
            const dealId = $el.attr('data-deal-id') ?? $el.find('[data-deal-id]').attr('data-deal-id');
            if (!dealId) return;

            const name = $el.find('.DealContent-module__truncate_sWbxETx, .a-truncate-full, [data-testid="deal-title"]').text().trim();
            if (!name) return;

            const priceText = $el.find('.a-price .a-offscreen, .DealPrice-module__dealPriceText_hyFmVLx').first().text().trim();
            const originalPriceText = $el.find('.a-text-price .a-offscreen, .DealContent-module__oldPrice_x0XCQwm').first().text().trim();

            const dealPrice = this.parsePrice(priceText);
            const originalPrice = this.parsePrice(originalPriceText);
            if (!dealPrice || !originalPrice || originalPrice <= dealPrice) return;

            const imageUrl = $el.find('img').first().attr('src') ?? '';
            const link = $el.find('a[href*="/dp/"], a[href*="/deal/"]').first().attr('href') ?? '';
            const productUrl = link.startsWith('http') ? link : `https://www.amazon.com.mx${link}`;

            const category = this.inferCategory(name);

            deals.push({
              externalId: dealId,
              retailer: 'amazon',
              productName: name,
              category,
              originalPrice,
              dealPrice,
              imageUrl,
              productUrl,
              scrapedAt: new Date(),
            });
          } catch {
            // Skip individual deal parse errors
          }
        });

        await this.delay();
      } catch (err) {
        errors.push(`Amazon page error (${url}): ${String(err)}`);
      }
    }

    this.log.info({ dealsFound: deals.length, errors: errors.length }, 'Amazon scrape complete');
    return { retailer: 'amazon', deals, errors, durationMs: Date.now() - start };
  }

  private parsePrice(text: string): number | null {
    const cleaned = text.replace(/[^0-9.,]/g, '').replace(/,/g, '');
    const num = parseFloat(cleaned);
    return isNaN(num) ? null : num;
  }

  private inferCategory(name: string): string {
    const lower = name.toLowerCase();
    if (/laptop|tablet|audifono|audifonos|celular|smart|watch|monitor|ssd|ram|usb|mouse|teclado|bocina|camara|iphone|samsung|xiaomi/.test(lower)) return 'tech';
    if (/cocina|hogar|almohada|sabanas|colchon|aspiradora|licuadora|sarten|olla/.test(lower)) return 'hogar';
    if (/zapato|tenis|ropa|playera|pantalon|vestido|bolsa|reloj|moda/.test(lower)) return 'moda';
    if (/crema|shampoo|perfume|maquillaje|labial|serum|skincare/.test(lower)) return 'belleza';
    if (/balon|pesa|yoga|bicicleta|deporte|gym|fitness/.test(lower)) return 'deportes';
    if (/juguete|lego|muneca|juego.*mesa|nerf/.test(lower)) return 'juguetes';
    return 'otros';
  }
}

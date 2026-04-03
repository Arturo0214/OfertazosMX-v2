import { BaseScraper } from './base-scraper.js';
import type { RawDeal, ScraperResult } from './types.js';
import { SCRAPING } from '../config/constants.js';

export class LiverpoolScraper extends BaseScraper {
  constructor() {
    super('liverpool', SCRAPING.LIVERPOOL_DELAY_MS);
  }

  async scrape(): Promise<ScraperResult> {
    const start = Date.now();
    const deals: RawDeal[] = [];
    const errors: string[] = [];

    try {
      // Dynamic import to make puppeteer optional
      let puppeteer: any;
      let StealthPlugin: any;
      try {
        // @ts-expect-error Optional dependency
        puppeteer = await import('puppeteer-extra');
        // @ts-expect-error Optional dependency
        StealthPlugin = await import('puppeteer-extra-plugin-stealth');
      } catch {
        this.log.warn('Puppeteer not available, skipping Liverpool scraper');
        return { retailer: 'liverpool', deals: [], errors: ['Puppeteer not installed'], durationMs: Date.now() - start };
      }

      puppeteer.default.use(StealthPlugin.default());
      const browser = await puppeteer.default.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
      });

      try {
        const page = await browser.newPage();
        await page.setViewport({ width: 1366, height: 768 });
        await page.goto('https://www.liverpool.com.mx/tienda/ofertas', {
          waitUntil: 'networkidle2',
          timeout: 60000,
        });

        await page.waitForSelector('.card-product, .m-product__card, [class*="ProductCard"]', { timeout: 15000 }).catch(() => null);

        // page.evaluate runs in browser context — types come from puppeteer, not our TS config
        const pageDeals: Array<{
          name: string;
          dealPrice: string;
          originalPrice: string;
          imageUrl: string;
          productUrl: string;
          id: string;
        }> = await (page as any).evaluate(`
          (() => {
            const cards = document.querySelectorAll('.card-product, .m-product__card, [class*="ProductCard"]');
            const results = [];
            cards.forEach(card => {
              const name = (card.querySelector('.card-title, h3, h4, [class*="title"]') || {}).textContent || '';
              const dealPrice = (card.querySelector('.card-price, .a-card-discount, [class*="current"]') || {}).textContent || '';
              const originalPrice = (card.querySelector('.card-price-strike, .a-card-price, [class*="was"], s, del') || {}).textContent || '';
              const img = card.querySelector('img');
              const imageUrl = img ? img.src : '';
              const anchor = card.querySelector('a');
              const link = anchor ? anchor.href : '';
              const idMatch = link.match(/\\/(\\w{6,})/);
              if (name.trim() && dealPrice.trim()) {
                results.push({
                  name: name.trim(),
                  dealPrice: dealPrice.trim(),
                  originalPrice: originalPrice.trim(),
                  imageUrl,
                  productUrl: link,
                  id: idMatch ? idMatch[1] : 'lv-' + Date.now(),
                });
              }
            });
            return results;
          })()
        `);

        for (const item of pageDeals) {
          const dealPrice = this.parsePrice(item.dealPrice);
          const originalPrice = this.parsePrice(item.originalPrice);
          if (!dealPrice || !originalPrice || originalPrice <= dealPrice) continue;

          deals.push({
            externalId: item.id,
            retailer: 'liverpool',
            productName: item.name,
            category: this.inferCategory(item.name),
            originalPrice,
            dealPrice,
            imageUrl: item.imageUrl,
            productUrl: item.productUrl,
            scrapedAt: new Date(),
          });
        }
      } finally {
        await browser.close();
      }
    } catch (err) {
      errors.push(`Liverpool scraper error: ${String(err)}`);
    }

    this.log.info({ dealsFound: deals.length, errors: errors.length }, 'Liverpool scrape complete');
    return { retailer: 'liverpool', deals, errors, durationMs: Date.now() - start };
  }

  private parsePrice(text: string): number | null {
    const cleaned = text.replace(/[^0-9.,]/g, '').replace(/,/g, '');
    const num = parseFloat(cleaned);
    return isNaN(num) ? null : num;
  }

  private inferCategory(name: string): string {
    const lower = name.toLowerCase();
    if (/laptop|tablet|celular|smart|tv|pantalla|audifonos|bocina|camara|iphone|samsung/.test(lower)) return 'tech';
    if (/cocina|hogar|almohada|colchon|mueble|comedor|sala|recamara/.test(lower)) return 'hogar';
    if (/zapato|tenis|ropa|playera|vestido|bolsa|reloj|joyeria/.test(lower)) return 'moda';
    if (/crema|perfume|maquillaje|skincare/.test(lower)) return 'belleza';
    return 'otros';
  }
}

import { gotScraping } from 'got-scraping';
import type { ScraperResult } from './types.js';
import { createChildLogger } from '../shared/logger.js';
import { withRetry, sleep } from '../shared/retry.js';
import { ScraperError } from '../shared/errors.js';
import { getProxyUrls } from '../config/env.js';

const USER_AGENTS = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Safari/605.1.15',
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
];

export abstract class BaseScraper {
  protected log;
  protected proxyUrls: string[];
  private proxyIndex = 0;

  constructor(
    protected retailerName: string,
    protected delayMs: number,
  ) {
    this.log = createChildLogger(`scraper:${retailerName}`);
    this.proxyUrls = getProxyUrls();
  }

  abstract scrape(): Promise<ScraperResult>;

  protected async fetchHtml(url: string): Promise<string> {
    return withRetry(
      async () => {
        const proxyUrl = this.getNextProxy();
        const response = await gotScraping({
          url,
          headerGeneratorOptions: {
            browsers: ['chrome', 'firefox'],
            locales: ['es-MX', 'es'],
          },
          proxyUrl: proxyUrl || undefined,
          timeout: { request: 30000 },
        });

        if (response.statusCode !== 200) {
          throw new ScraperError(this.retailerName, `HTTP ${response.statusCode} for ${url}`);
        }

        return response.body;
      },
      `fetch:${url}`,
      { maxRetries: 3 },
    );
  }

  protected async fetchJson<T>(url: string): Promise<T> {
    return withRetry(
      async () => {
        const response = await gotScraping({
          url,
          responseType: 'json',
          headerGeneratorOptions: {
            browsers: ['chrome'],
            locales: ['es-MX'],
          },
          timeout: { request: 30000 },
        });

        if (response.statusCode !== 200) {
          throw new ScraperError(this.retailerName, `HTTP ${response.statusCode} for ${url}`);
        }

        return response.body as T;
      },
      `fetchJson:${url}`,
      { maxRetries: 3 },
    );
  }

  protected getRandomUserAgent(): string {
    return USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)]!;
  }

  private getNextProxy(): string | null {
    if (this.proxyUrls.length === 0) return null;
    const proxy = this.proxyUrls[this.proxyIndex % this.proxyUrls.length]!;
    this.proxyIndex++;
    return proxy;
  }

  protected async delay(): Promise<void> {
    const jitter = Math.random() * this.delayMs * 0.2;
    await sleep(this.delayMs + jitter);
  }
}

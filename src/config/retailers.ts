export interface RetailerConfig {
  name: string;
  slug: 'amazon' | 'walmart' | 'mercadolibre' | 'liverpool';
  baseUrl: string;
  dealUrls: string[];
  delayMs: number;
  trustScore: number;
  affiliateTagParam?: string;
}

export const RETAILERS: Record<string, RetailerConfig> = {
  amazon: {
    name: 'Amazon MX',
    slug: 'amazon',
    baseUrl: 'https://www.amazon.com.mx',
    dealUrls: [
      'https://www.amazon.com.mx/deals',
      'https://www.amazon.com.mx/gp/goldbox',
    ],
    delayMs: 3000,
    trustScore: 18,
    affiliateTagParam: 'tag',
  },
  walmart: {
    name: 'Walmart MX',
    slug: 'walmart',
    baseUrl: 'https://www.walmart.com.mx',
    dealUrls: [
      'https://www.walmart.com.mx/ofertas',
    ],
    delayMs: 2000,
    trustScore: 15,
  },
  mercadolibre: {
    name: 'Mercado Libre',
    slug: 'mercadolibre',
    baseUrl: 'https://www.mercadolibre.com.mx',
    dealUrls: [
      'https://api.mercadolibre.com/sites/MLM/search?deal_ids=all',
      'https://api.mercadolibre.com/highlights/MLM/deal_of_the_day',
    ],
    delayMs: 100,
    trustScore: 16,
  },
  liverpool: {
    name: 'Liverpool',
    slug: 'liverpool',
    baseUrl: 'https://www.liverpool.com.mx',
    dealUrls: [
      'https://www.liverpool.com.mx/tienda/ofertas',
    ],
    delayMs: 5000,
    trustScore: 20,
  },
} as const;

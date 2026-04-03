export interface RawDeal {
  externalId: string;
  retailer: 'amazon' | 'walmart' | 'mercadolibre' | 'liverpool';
  productName: string;
  category: string;
  originalPrice: number;
  dealPrice: number;
  imageUrl: string;
  productUrl: string;
  scrapedAt: Date;
}

export interface ScraperResult {
  retailer: string;
  deals: RawDeal[];
  errors: string[];
  durationMs: number;
}

export interface AllScrapersResult {
  deals: RawDeal[];
  errors: string[];
  totalDurationMs: number;
  retailerResults: Record<string, { count: number; errors: string[] }>;
}

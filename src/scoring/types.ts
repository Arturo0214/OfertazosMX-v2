export interface ScoreBreakdown {
  discountScore: number;
  categoryScore: number;
  retailerScore: number;
  historicalScore: number;
  total: number;
}

export interface ScoredDeal {
  externalId: string;
  retailer: string;
  productName: string;
  category: string;
  originalPrice: number;
  dealPrice: number;
  discountPct: number;
  imageUrl: string;
  productUrl: string;
  affiliateUrl: string;
  score: number;
  scoreBreakdown: ScoreBreakdown;
  status: 'published' | 'saved' | 'discarded';
  scrapedAt: Date;
}

export interface ScoringResult {
  published: ScoredDeal[];
  saved: ScoredDeal[];
  discardedCount: number;
  totalScored: number;
}

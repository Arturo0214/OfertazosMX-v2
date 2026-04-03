export interface ChannelCopy {
  tiktok: {
    script: string;
    hookLine: string;
  };
  whatsapp: string;
  telegram: string;
  instagram: string;
}

export interface CopyGenerationInput {
  productName: string;
  retailer: string;
  originalPrice: number;
  dealPrice: number;
  discountPct: number;
  category: string;
  shortUrl: string;
}

export interface CopyGenerationResult {
  copy: ChannelCopy;
  shortUrl: string;
  tokensUsed: number;
}

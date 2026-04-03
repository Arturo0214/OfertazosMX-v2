export interface PublicationResult {
  channel: string;
  status: 'sent' | 'failed' | 'pending_manual';
  messageId?: string;
  error?: string;
}

export interface DealForPublishing {
  id: string;
  productName: string;
  retailer: string;
  category: string;
  originalPrice: number;
  dealPrice: number;
  discountPct: number;
  imageUrl: string;
  affiliateUrl: string;
}

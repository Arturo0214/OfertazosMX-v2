import type { CopyGenerationInput, CopyGenerationResult } from './types.js';
import { generateAllCopies } from './claude.js';
import { generateShortLink } from '../tracking/links.js';
import { injectAffiliateTag } from '../tracking/affiliates.js';
import { calculateDiscountPct } from '../shared/utils.js';

export async function generateCopyForDeal(deal: {
  id?: string;
  productName: string;
  retailer: string;
  originalPrice: number;
  dealPrice: number;
  category: string;
  productUrl: string;
}): Promise<CopyGenerationResult> {
  const affiliateUrl = injectAffiliateTag(deal.productUrl, deal.retailer);
  const shortUrl = await generateShortLink(affiliateUrl, deal.id);
  const discountPct = calculateDiscountPct(deal.originalPrice, deal.dealPrice);

  const input: CopyGenerationInput = {
    productName: deal.productName,
    retailer: deal.retailer,
    originalPrice: deal.originalPrice,
    dealPrice: deal.dealPrice,
    discountPct,
    category: deal.category,
    shortUrl,
  };

  const { copy, tokensUsed } = await generateAllCopies(input);

  return { copy, shortUrl, tokensUsed };
}

export type { ChannelCopy, CopyGenerationResult } from './types.js';

import type { ScoredDeal, ScoringResult } from './types.js';
import { scoreDeal } from './engine.js';
import { SCORING } from '../config/constants.js';
import { getSupabase } from '../db/client.js';
import { createChildLogger } from '../shared/logger.js';
import { calculateDiscountPct } from '../shared/utils.js';
import { injectAffiliateTag } from '../tracking/affiliates.js';

const log = createChildLogger('scoring');

export async function scoreDeals(rawDeals: unknown[]): Promise<ScoringResult> {
  const published: ScoredDeal[] = [];
  const saved: ScoredDeal[] = [];
  let discardedCount = 0;
  const supabase = getSupabase();

  for (const raw of rawDeals) {
    const deal = raw as {
      externalId: string;
      retailer: string;
      productName: string;
      category: string;
      originalPrice: number;
      dealPrice: number;
      imageUrl: string;
      productUrl: string;
      scrapedAt: string | Date;
    };

    const discountPct = calculateDiscountPct(deal.originalPrice, deal.dealPrice);
    const breakdown = await scoreDeal(discountPct, deal.category, deal.retailer);
    const affiliateUrl = injectAffiliateTag(deal.productUrl, deal.retailer);

    let status: 'published' | 'saved' | 'discarded';
    if (breakdown.total >= SCORING.PUBLISH_THRESHOLD) {
      status = 'published';
    } else if (breakdown.total >= SCORING.SAVE_THRESHOLD) {
      status = 'saved';
    } else {
      status = 'discarded';
    }

    const scored: ScoredDeal = {
      externalId: deal.externalId,
      retailer: deal.retailer,
      productName: deal.productName,
      category: deal.category,
      originalPrice: deal.originalPrice,
      dealPrice: deal.dealPrice,
      discountPct,
      imageUrl: deal.imageUrl,
      productUrl: deal.productUrl,
      affiliateUrl,
      score: breakdown.total,
      scoreBreakdown: breakdown,
      status,
      scrapedAt: new Date(deal.scrapedAt),
    };

    // Upsert to database
    const { error } = await supabase.from('deals').upsert(
      {
        external_id: scored.externalId,
        retailer: scored.retailer,
        product_name: scored.productName,
        category: scored.category,
        original_price: scored.originalPrice,
        deal_price: scored.dealPrice,
        image_url: scored.imageUrl,
        product_url: scored.productUrl,
        affiliate_url: scored.affiliateUrl,
        score: scored.score,
        score_breakdown: scored.scoreBreakdown,
        status: scored.status,
        scraped_at: scored.scrapedAt.toISOString(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'retailer,external_id' },
    );

    if (error) {
      log.error({ error, externalId: deal.externalId }, 'Failed to upsert deal');
      continue;
    }

    if (status === 'published') published.push(scored);
    else if (status === 'saved') saved.push(scored);
    else discardedCount++;
  }

  log.info(
    { published: published.length, saved: saved.length, discarded: discardedCount },
    'Scoring complete',
  );

  return { published, saved, discardedCount, totalScored: rawDeals.length };
}

export type { ScoredDeal, ScoringResult };

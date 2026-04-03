import type { ScoreBreakdown } from './types.js';
import { RETAILER_TRUST_SCORES, SCORE_WEIGHTS } from './weights.js';
import { SCORING, CATEGORIES } from '../config/constants.js';
import { getSupabase } from '../db/client.js';
import { createChildLogger } from '../shared/logger.js';

const log = createChildLogger('scoring');

const categoryPopularity = new Map<string, number>(CATEGORIES.map((c) => [c.slug, c.popularityScore]));

export function calculateDiscountScore(discountPct: number): number {
  if (discountPct < 10) return 0;
  return Math.min(
    (discountPct / SCORE_WEIGHTS.DISCOUNT_FULL_AT_PCT) * SCORE_WEIGHTS.DISCOUNT_MAX,
    SCORE_WEIGHTS.DISCOUNT_MAX,
  );
}

export function calculateCategoryScore(category: string): number {
  const popularity = categoryPopularity.get(category) ?? 35;
  return (popularity / 100) * SCORE_WEIGHTS.CATEGORY_MAX;
}

export function calculateRetailerScore(retailer: string): number {
  return RETAILER_TRUST_SCORES[retailer] ?? 10;
}

export async function calculateHistoricalScore(_retailer: string, _category: string): Promise<number> {
  try {
    const supabase = getSupabase();

    // Get average clicks for this retailer+category combo
    const { data, error } = await supabase
      .from('click_events')
      .select('deal_id', { count: 'exact' })
      .gte('clicked_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());

    if (error || !data) {
      return SCORING.HISTORICAL_DEFAULT_SCORE;
    }

    // If no historical data, return default
    if (data.length === 0) {
      return SCORING.HISTORICAL_DEFAULT_SCORE;
    }

    const avgClicks = data.length / Math.max(1, new Set(data.map((d) => d.deal_id)).size);
    return Math.min(
      (avgClicks / SCORING.HISTORICAL_BENCHMARK_CLICKS) * SCORE_WEIGHTS.HISTORICAL_MAX,
      SCORE_WEIGHTS.HISTORICAL_MAX,
    );
  } catch (err) {
    log.warn({ err }, 'Failed to calculate historical score, using default');
    return SCORING.HISTORICAL_DEFAULT_SCORE;
  }
}

export async function scoreDeal(
  discountPct: number,
  category: string,
  retailer: string,
): Promise<ScoreBreakdown> {
  const discountScore = Math.round(calculateDiscountScore(discountPct));
  const categoryScore = Math.round(calculateCategoryScore(category));
  const retailerScore = calculateRetailerScore(retailer);
  const historicalScore = Math.round(await calculateHistoricalScore(retailer, category));

  const total = discountScore + categoryScore + retailerScore + historicalScore;

  return {
    discountScore,
    categoryScore,
    retailerScore,
    historicalScore,
    total,
  };
}

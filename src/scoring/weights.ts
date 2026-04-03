export const RETAILER_TRUST_SCORES: Record<string, number> = {
  liverpool: 20,
  amazon: 18,
  mercadolibre: 16,
  walmart: 15,
};

export const SCORE_WEIGHTS = {
  DISCOUNT_MAX: 40,
  DISCOUNT_FULL_AT_PCT: 70,
  CATEGORY_MAX: 25,
  RETAILER_MAX: 20,
  HISTORICAL_MAX: 15,
} as const;

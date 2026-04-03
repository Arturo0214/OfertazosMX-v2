export const SCORING = {
  PUBLISH_THRESHOLD: 80,
  SAVE_THRESHOLD: 40,
  HISTORICAL_BENCHMARK_CLICKS: 50,
  HISTORICAL_DEFAULT_SCORE: 8,
} as const;

export const CHANNELS = {
  MAX_WHATSAPP_PER_DAY: 6,
  MAX_TELEGRAM_PER_DAY: 15,
  HIGH_CONVERSION_HOURS: [12, 13, 14, 20, 21, 22],
} as const;

export const SCRAPING = {
  AMAZON_DELAY_MS: 3000,
  WALMART_DELAY_MS: 2000,
  MERCADOLIBRE_DELAY_MS: 100,
  LIVERPOOL_DELAY_MS: 5000,
  MAX_RETRIES: 3,
} as const;

export const TRACKING = {
  SHORT_CODE_LENGTH: 6,
  SHORT_CODE_ALPHABET: '0123456789abcdefghijklmnopqrstuvwxyz',
} as const;

export const CATEGORIES = [
  { slug: 'tech', label: 'Tecnologia', popularityScore: 95, telegramChannel: '@ofertazos_tech' },
  { slug: 'hogar', label: 'Hogar', popularityScore: 80, telegramChannel: '@ofertazos_hogar' },
  { slug: 'moda', label: 'Moda', popularityScore: 75, telegramChannel: '@ofertazos_moda' },
  { slug: 'belleza', label: 'Belleza', popularityScore: 65, telegramChannel: '@ofertazos_moda' },
  { slug: 'deportes', label: 'Deportes', popularityScore: 60, telegramChannel: '@ofertazos_general' },
  { slug: 'juguetes', label: 'Juguetes', popularityScore: 55, telegramChannel: '@ofertazos_general' },
  { slug: 'alimentos', label: 'Alimentos', popularityScore: 50, telegramChannel: '@ofertazos_general' },
  { slug: 'libros', label: 'Libros', popularityScore: 40, telegramChannel: '@ofertazos_general' },
  { slug: 'otros', label: 'Otros', popularityScore: 35, telegramChannel: '@ofertazos_general' },
] as const;

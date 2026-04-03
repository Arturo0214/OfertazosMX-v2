import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().default(3000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),

  SUPABASE_URL: z.string().url(),
  SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),

  ANTHROPIC_API_KEY: z.string().min(1),
  CLAUDE_MODEL: z.string().default('claude-sonnet-4-20250514'),

  TELEGRAM_BOT_TOKEN: z.string().min(1),
  TELEGRAM_ADMIN_CHAT_ID: z.string().min(1),
  TELEGRAM_CHANNEL_TECH: z.string().default('@ofertazos_tech'),
  TELEGRAM_CHANNEL_HOGAR: z.string().default('@ofertazos_hogar'),
  TELEGRAM_CHANNEL_MODA: z.string().default('@ofertazos_moda'),
  TELEGRAM_CHANNEL_GENERAL: z.string().default('@ofertazos_general'),

  WHATSAPP_ACCESS_TOKEN: z.string().default(''),
  WHATSAPP_PHONE_NUMBER_ID: z.string().default(''),
  WHATSAPP_ADMIN_PHONE: z.string().default(''),

  META_ACCESS_TOKEN: z.string().default(''),
  INSTAGRAM_BUSINESS_ACCOUNT_ID: z.string().default(''),

  AMAZON_ASSOCIATE_TAG: z.string().default('ofertazosmx-20'),
  MERCADOLIBRE_PARTNER_ID: z.string().default(''),
  WALMART_AFFILIATE_ID: z.string().default(''),

  PROXY_URLS: z.string().default(''),
  SCRAPE_CONCURRENCY: z.coerce.number().default(2),

  SHORT_LINK_BASE_URL: z.string().url().default('http://localhost:3000'),

  N8N_WEBHOOK_URL: z.string().url().default('http://localhost:5678'),
});

export type Env = z.infer<typeof envSchema>;

function loadEnv(): Env {
  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    console.error('Invalid environment variables:');
    for (const issue of result.error.issues) {
      console.error(`  ${issue.path.join('.')}: ${issue.message}`);
    }
    process.exit(1);
  }
  return result.data;
}

export const env = loadEnv();

export function getProxyUrls(): string[] {
  if (!env.PROXY_URLS) return [];
  return env.PROXY_URLS.split(',').map((u) => u.trim()).filter(Boolean);
}

export function isWhatsAppConfigured(): boolean {
  return Boolean(env.WHATSAPP_ACCESS_TOKEN && env.WHATSAPP_PHONE_NUMBER_ID);
}

export function isInstagramConfigured(): boolean {
  return Boolean(env.META_ACCESS_TOKEN && env.INSTAGRAM_BUSINESS_ACCOUNT_ID);
}

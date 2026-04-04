import type { ChannelCopy, CopyGenerationInput } from './types.js';
import { createChildLogger } from '../shared/logger.js';

const log = createChildLogger('copy-generation');

/**
 * Template-based copy generation — no external API needed.
 * Produces channel-specific marketing text from deal data.
 */

const CATEGORY_EMOJIS: Record<string, string> = {
  tech: '💻',
  tecnologia: '💻',
  hogar: '🏠',
  moda: '👗',
  belleza: '💄',
  deportes: '⚽',
  juguetes: '🧸',
  alimentos: '🍔',
  salud: '💊',
  general: '🔥',
};

function emoji(category: string): string {
  return CATEGORY_EMOJIS[category.toLowerCase()] ?? '🔥';
}

function formatMoney(n: number): string {
  return `$${n.toLocaleString('es-MX', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

function buildTelegram(input: CopyGenerationInput): string {
  const e = emoji(input.category);
  return [
    `${e} *${input.productName}*`,
    ``,
    `🏷 ~${formatMoney(input.originalPrice)}~ ➜ *${formatMoney(input.dealPrice)}*`,
    `📉 *-${input.discountPct}%* de descuento`,
    `🏬 ${input.retailer}`,
    ``,
    `👉 [Ir a la oferta](${input.shortUrl})`,
    ``,
    `⚡ Precio puede cambiar sin aviso`,
  ].join('\n');
}

function buildWhatsApp(input: CopyGenerationInput): string {
  const e = emoji(input.category);
  return [
    `${e} *${input.productName}*`,
    ``,
    `💰 De ~${formatMoney(input.originalPrice)}~ a *${formatMoney(input.dealPrice)}*`,
    `📉 *${input.discountPct}% de descuento*`,
    `🏬 ${input.retailer}`,
    ``,
    `🔗 ${input.shortUrl}`,
    ``,
    `⚡ Aprovecha antes de que suba de precio`,
  ].join('\n');
}

function buildInstagram(input: CopyGenerationInput): string {
  const e = emoji(input.category);
  return [
    `${e} ${input.productName}`,
    ``,
    `💰 De ${formatMoney(input.originalPrice)} a solo ${formatMoney(input.dealPrice)}`,
    `📉 ${input.discountPct}% de descuento en ${input.retailer}`,
    ``,
    `🔗 Link en bio o en historias`,
    ``,
    `#OfertazosMX #Ofertas #Descuentos #${input.retailer.replace(/\s+/g, '')} #Mexico #Ahorro #Promociones`,
  ].join('\n');
}

function buildTikTok(input: CopyGenerationInput): { script: string; hookLine: string } {
  const hookLine = `${formatMoney(input.dealPrice)} por ${input.productName} — ${input.discountPct}% OFF`;
  const script = [
    `Miren este ofertazo que encontre.`,
    `${input.productName} en ${input.retailer}.`,
    `Estaba en ${formatMoney(input.originalPrice)} y ahora esta en ${formatMoney(input.dealPrice)}.`,
    `Eso es ${input.discountPct} por ciento de descuento.`,
    `El link esta en mi bio. Corranle antes de que se acabe.`,
  ].join(' ');

  return { script, hookLine };
}

export async function generateAllCopies(
  input: CopyGenerationInput,
): Promise<{ copy: ChannelCopy; tokensUsed: number }> {
  const copy: ChannelCopy = {
    tiktok: buildTikTok(input),
    whatsapp: buildWhatsApp(input),
    telegram: buildTelegram(input),
    instagram: buildInstagram(input),
  };

  log.info('Copy generated via templates (no AI)');

  return { copy, tokensUsed: 0 };
}

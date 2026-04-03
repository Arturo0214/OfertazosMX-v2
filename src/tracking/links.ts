import { customAlphabet } from 'nanoid';
import { TRACKING } from '../config/constants.js';
import { env } from '../config/env.js';

const generateCode = customAlphabet(TRACKING.SHORT_CODE_ALPHABET, TRACKING.SHORT_CODE_LENGTH);

export function createShortCode(): string {
  return generateCode();
}

export function buildShortUrl(code: string): string {
  return `${env.SHORT_LINK_BASE_URL}/r/${code}`;
}

export async function generateShortLink(_targetUrl: string, _dealId?: string): Promise<string> {
  const code = createShortCode();
  return buildShortUrl(code);
}

export function extractShortCode(shortUrl: string): string | null {
  const match = shortUrl.match(/\/r\/([a-z0-9]+)$/);
  return match?.[1] ?? null;
}

export function appendUtmParams(
  url: string,
  channel: string,
  dealId: string,
  retailer: string,
): string {
  const separator = url.includes('?') ? '&' : '?';
  const campaignId = dealId.slice(0, 8);
  return `${url}${separator}utm_source=ofertazosmx&utm_medium=${channel}&utm_campaign=${campaignId}&utm_content=${retailer}`;
}

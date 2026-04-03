import { env } from '../config/env.js';

export function injectAffiliateTag(productUrl: string, retailer: string): string {
  switch (retailer) {
    case 'amazon':
      return injectAmazonTag(productUrl);
    case 'mercadolibre':
      return injectMLTag(productUrl);
    case 'walmart':
      return injectWalmartTag(productUrl);
    default:
      return productUrl;
  }
}

function injectAmazonTag(url: string): string {
  const tag = env.AMAZON_ASSOCIATE_TAG;
  if (!tag) return url;

  try {
    const parsed = new URL(url);
    parsed.searchParams.set('tag', tag);
    return parsed.toString();
  } catch {
    const separator = url.includes('?') ? '&' : '?';
    return `${url}${separator}tag=${tag}`;
  }
}

function injectMLTag(url: string): string {
  const partnerId = env.MERCADOLIBRE_PARTNER_ID;
  if (!partnerId) return url;

  // ML affiliates typically use a redirect URL or query param
  try {
    const parsed = new URL(url);
    parsed.searchParams.set('matt_tool', partnerId);
    parsed.searchParams.set('matt_word', 'ofertazosmx');
    return parsed.toString();
  } catch {
    return url;
  }
}

function injectWalmartTag(url: string): string {
  const affiliateId = env.WALMART_AFFILIATE_ID;
  if (!affiliateId) return url;

  try {
    const parsed = new URL(url);
    parsed.searchParams.set('afid', affiliateId);
    return parsed.toString();
  } catch {
    return url;
  }
}

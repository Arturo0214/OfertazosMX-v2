import { getSupabase } from '../db/client.js';
import { createChildLogger } from '../shared/logger.js';
const log = createChildLogger('tracking');

export async function handleConversionPostback(body: {
  dealId?: string;
  deal_id?: string;
  channel?: string;
  revenue?: number;
  orderId?: string;
  order_id?: string;
}): Promise<void> {
  const dealId = body.dealId ?? body.deal_id;
  const orderId = body.orderId ?? body.order_id;
  const revenue = body.revenue ?? 0;

  if (!dealId) {
    log.warn({ body }, 'Conversion postback missing deal ID');
    return;
  }

  const supabase = getSupabase();
  const { error } = await supabase.from('conversions').insert({
    deal_id: dealId,
    channel: body.channel ?? null,
    revenue,
    order_id: orderId ?? null,
  });

  if (error) {
    log.error({ error, dealId }, 'Failed to record conversion');
    throw error;
  }

  log.info({ dealId, revenue, orderId }, 'Conversion recorded');
}

export { handleClickRedirect } from './clicks.js';
export { generateShortLink, createShortCode, buildShortUrl } from './links.js';
export { injectAffiliateTag } from './affiliates.js';

import { gotScraping } from 'got-scraping';
import { env, isWhatsAppConfigured } from '../config/env.js';
import type { PublicationResult, DealForPublishing } from './types.js';
import { sendAdminMessage } from './telegram.js';
import { createChildLogger } from '../shared/logger.js';

const log = createChildLogger('channel:whatsapp');

export async function publishToWhatsApp(
  deal: DealForPublishing,
  copy: string,
  shortUrl: string,
): Promise<PublicationResult> {
  if (!isWhatsAppConfigured()) {
    return publishViaFallback(deal, copy, shortUrl);
  }

  try {
    const response = await gotScraping({
      url: `https://graph.facebook.com/v18.0/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.WHATSAPP_ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: env.WHATSAPP_ADMIN_PHONE,
        type: 'text',
        text: { body: copy },
      }),
      responseType: 'json',
    });

    if (response.statusCode === 200) {
      log.info({ deal: deal.productName }, 'Published to WhatsApp');
      return { channel: 'whatsapp', status: 'sent' };
    }

    throw new Error(`WhatsApp API returned ${response.statusCode}`);
  } catch (err) {
    log.error({ err }, 'WhatsApp API failed, using fallback');
    return publishViaFallback(deal, copy, shortUrl);
  }
}

async function publishViaFallback(
  deal: DealForPublishing,
  copy: string,
  _shortUrl: string,
): Promise<PublicationResult> {
  // Send to admin via Telegram with instruction to forward to WhatsApp
  const message = `📱 *REENVIAR A WHATSAPP:*\n\n${copy}\n\n_Copia y pega este mensaje en el canal de WhatsApp_`;
  await sendAdminMessage(message);

  log.info({ deal: deal.productName }, 'WhatsApp copy sent to admin via Telegram');
  return { channel: 'whatsapp', status: 'pending_manual' };
}

import { gotScraping } from 'got-scraping';
import { env, isInstagramConfigured } from '../config/env.js';
import type { PublicationResult, DealForPublishing } from './types.js';
import { sendAdminMessage } from './telegram.js';
import { createChildLogger } from '../shared/logger.js';

const log = createChildLogger('channel:instagram');

export async function publishToInstagram(
  deal: DealForPublishing,
  copy: string,
  _shortUrl: string,
): Promise<PublicationResult> {
  if (!isInstagramConfigured()) {
    return publishViaFallback(deal, copy);
  }

  try {
    // Step 1: Create media container
    const createResponse = await gotScraping({
      url: `https://graph.facebook.com/v18.0/${env.INSTAGRAM_BUSINESS_ACCOUNT_ID}/media`,
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.META_ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        image_url: deal.imageUrl,
        caption: copy,
      }),
      responseType: 'json',
    });

    const containerId = (createResponse.body as { id: string }).id;

    // Step 2: Publish the container
    const publishResponse = await gotScraping({
      url: `https://graph.facebook.com/v18.0/${env.INSTAGRAM_BUSINESS_ACCOUNT_ID}/media_publish`,
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.META_ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ creation_id: containerId }),
      responseType: 'json',
    });

    const mediaId = (publishResponse.body as { id: string }).id;
    log.info({ deal: deal.productName, mediaId }, 'Published to Instagram');
    return { channel: 'instagram', status: 'sent', messageId: mediaId };
  } catch (err) {
    log.error({ err }, 'Instagram API failed, using fallback');
    return publishViaFallback(deal, copy);
  }
}

async function publishViaFallback(
  deal: DealForPublishing,
  copy: string,
): Promise<PublicationResult> {
  const message = `📸 *SUBIR A INSTAGRAM:*\n\n🖼 Imagen: ${deal.imageUrl}\n\n📝 Caption:\n${copy}\n\n_Sube esta imagen como Story o Post en Instagram_`;
  await sendAdminMessage(message);

  log.info({ deal: deal.productName }, 'Instagram copy sent to admin via Telegram');
  return { channel: 'instagram', status: 'pending_manual' };
}

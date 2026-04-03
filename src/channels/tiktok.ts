import type { PublicationResult, DealForPublishing } from './types.js';
import { sendAdminMessage } from './telegram.js';
import { createChildLogger } from '../shared/logger.js';

const log = createChildLogger('channel:tiktok');

export async function publishToTikTok(
  deal: DealForPublishing,
  copy: { script: string; hookLine: string },
  _shortUrl: string,
): Promise<PublicationResult> {
  // TikTok doesn't have a reliable posting API for standard accounts
  // We send the script to the admin to record manually
  const message = `🎬 *GRABAR TIKTOK:*

🎯 *Gancho (primeros 3 seg):*
${copy.hookLine}

📝 *Script completo:*
${copy.script}

📦 *Producto:* ${deal.productName}
🏷 *Precio:* $${deal.dealPrice} (antes $${deal.originalPrice})
📉 *Descuento:* ${deal.discountPct}%

_Graba este video desde tu celular y subelo a TikTok + Instagram Reels_`;

  await sendAdminMessage(message);

  log.info({ deal: deal.productName }, 'TikTok script sent to admin');
  return { channel: 'tiktok', status: 'pending_manual' };
}

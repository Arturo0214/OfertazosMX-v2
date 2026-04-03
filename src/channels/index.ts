import type { PublicationResult, DealForPublishing } from './types.js';
import type { ChannelCopy } from '../copy-generation/types.js';
import { publishToTelegram } from './telegram.js';
import { publishToWhatsApp } from './whatsapp.js';
import { publishToInstagram } from './instagram.js';
import { publishToTikTok } from './tiktok.js';
import { getSupabase } from '../db/client.js';
import { createChildLogger } from '../shared/logger.js';

const log = createChildLogger('channels');

export async function publishToChannels(
  deal: DealForPublishing,
  copy: ChannelCopy,
  shortUrl: string,
): Promise<{ results: PublicationResult[] }> {
  const results: PublicationResult[] = [];
  const supabase = getSupabase();

  // Publish to all channels in parallel
  const [telegramResult, whatsappResult, instagramResult, tiktokResult] = await Promise.allSettled([
    publishToTelegram(deal, copy.telegram, shortUrl),
    publishToWhatsApp(deal, copy.whatsapp, shortUrl),
    publishToInstagram(deal, copy.instagram, shortUrl),
    publishToTikTok(deal, copy.tiktok, shortUrl),
  ]);

  const channelResults = [
    { result: telegramResult, copy: copy.telegram, channel: 'telegram' },
    { result: whatsappResult, copy: copy.whatsapp, channel: 'whatsapp' },
    { result: instagramResult, copy: copy.instagram, channel: 'instagram' },
    { result: tiktokResult, copy: `${copy.tiktok.hookLine}\n\n${copy.tiktok.script}`, channel: 'tiktok' },
  ];

  for (const { result, copy: copyText, channel } of channelResults) {
    const pubResult: PublicationResult =
      result.status === 'fulfilled'
        ? result.value
        : { channel, status: 'failed', error: String(result.reason) };

    results.push(pubResult);

    // Record publication in DB
    const { error } = await supabase.from('publications').upsert(
      {
        deal_id: deal.id,
        channel: pubResult.channel,
        copy_text: copyText,
        short_url: shortUrl,
        message_id: pubResult.messageId ?? null,
        status: pubResult.status,
        published_at: pubResult.status === 'sent' ? new Date().toISOString() : null,
      },
      { onConflict: 'deal_id,channel' },
    );

    if (error) {
      log.error({ error, channel: pubResult.channel }, 'Failed to record publication');
    }
  }

  log.info(
    { deal: deal.productName, results: results.map((r) => `${r.channel}:${r.status}`) },
    'Publishing complete',
  );

  return { results };
}

export type { PublicationResult, DealForPublishing } from './types.js';

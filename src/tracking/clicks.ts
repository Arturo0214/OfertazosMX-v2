import { createHash } from 'crypto';
import type { Request, Response } from 'express';
import { getSupabase } from '../db/client.js';
import { createChildLogger } from '../shared/logger.js';

const log = createChildLogger('tracking:clicks');

export async function handleClickRedirect(req: Request, res: Response): Promise<void> {
  const { shortCode } = req.params;

  const supabase = getSupabase();

  // Look up the publication by short_url containing this code
  const { data: pub, error } = await supabase
    .from('publications')
    .select('deal_id, channel, short_url')
    .like('short_url', `%${shortCode}`)
    .single();

  if (error || !pub) {
    log.warn({ shortCode }, 'Short code not found');
    res.status(404).json({ error: 'Link not found' });
    return;
  }

  // Get the deal's affiliate URL
  const { data: deal } = await supabase
    .from('deals')
    .select('affiliate_url, product_url')
    .eq('id', pub.deal_id)
    .single();

  const targetUrl = deal?.affiliate_url ?? deal?.product_url;
  if (!targetUrl) {
    res.status(404).json({ error: 'Deal not found' });
    return;
  }

  // Log click event (non-blocking)
  const ipRaw = req.ip ?? req.headers['x-forwarded-for']?.toString() ?? 'unknown';
  const ipHash = createHash('sha256').update(ipRaw).digest('hex').slice(0, 16);

  supabase
    .from('click_events')
    .insert({
      short_code: shortCode,
      deal_id: pub.deal_id,
      channel: pub.channel,
      user_agent: req.headers['user-agent'] ?? null,
      ip_hash: ipHash,
      referer: req.headers['referer'] ?? null,
    })
    .then(({ error: insertError }) => {
      if (insertError) log.error({ insertError, shortCode }, 'Failed to log click');
    });

  // Redirect to affiliate URL
  res.redirect(302, targetUrl);
}

import { getSupabase } from '../client.js';

export async function getClicksForDeal(dealId: string) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('click_events')
    .select('*')
    .eq('deal_id', dealId)
    .order('clicked_at', { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function getClickCountByChannel(since: Date) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('click_events')
    .select('channel')
    .gte('clicked_at', since.toISOString());

  if (error) throw error;

  const counts: Record<string, number> = {};
  for (const click of data ?? []) {
    const ch = click.channel ?? 'unknown';
    counts[ch] = (counts[ch] ?? 0) + 1;
  }
  return counts;
}

import { getSupabase } from '../client.js';

export async function getPublishableDeals(limit = 10) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('deals')
    .select('*')
    .eq('status', 'published')
    .order('score', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data ?? [];
}

export async function getDealById(id: string) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('deals')
    .select('*')
    .eq('id', id)
    .single();

  if (error) throw error;
  return data;
}

export async function getSavedDeals(limit = 20) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('deals')
    .select('*')
    .eq('status', 'saved')
    .order('score', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data ?? [];
}

export async function getTodayPublicationCount(channel: string): Promise<number> {
  const supabase = getSupabase();
  const today = new Date().toISOString().split('T')[0]!;

  const { count, error } = await supabase
    .from('publications')
    .select('*', { count: 'exact', head: true })
    .eq('channel', channel)
    .eq('status', 'sent')
    .gte('published_at', `${today}T00:00:00Z`);

  if (error) throw error;
  return count ?? 0;
}

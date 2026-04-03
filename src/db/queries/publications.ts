import { getSupabase } from '../client.js';

export async function getPublicationsForDeal(dealId: string) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('publications')
    .select('*')
    .eq('deal_id', dealId);

  if (error) throw error;
  return data ?? [];
}

export async function getRecentPublications(limit = 20) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('publications')
    .select('*, deals(product_name, retailer, deal_price)')
    .eq('status', 'sent')
    .order('published_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data ?? [];
}

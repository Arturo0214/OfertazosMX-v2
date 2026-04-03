import { getSupabase } from '../client.js';

export async function getConversionsForDeal(dealId: string) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('conversions')
    .select('*')
    .eq('deal_id', dealId)
    .order('converted_at', { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function getTotalRevenue(since: Date): Promise<number> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('conversions')
    .select('revenue')
    .gte('converted_at', since.toISOString());

  if (error) throw error;
  return (data ?? []).reduce((sum, c) => sum + Number(c.revenue), 0);
}

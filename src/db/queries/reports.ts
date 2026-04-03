import { getSupabase } from '../client.js';

export async function getLatestReport() {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('daily_reports')
    .select('*')
    .order('report_date', { ascending: false })
    .limit(1)
    .single();

  if (error) throw error;
  return data;
}

export async function getReportByDate(date: string) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('daily_reports')
    .select('*')
    .eq('report_date', date)
    .single();

  if (error) throw error;
  return data;
}

import { getSupabase } from '../db/client.js';
import type { DailyReport } from './types.js';
import { createChildLogger } from '../shared/logger.js';

const log = createChildLogger('reports');

export async function generateReport(): Promise<DailyReport> {
  const supabase = getSupabase();
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const yesterdayStr = yesterday.toISOString().split('T')[0]!;
  const startOfDay = `${yesterdayStr}T00:00:00Z`;
  const endOfDay = `${yesterdayStr}T23:59:59Z`;

  // Deals scraped/published
  const { count: dealsScraped } = await supabase
    .from('deals')
    .select('*', { count: 'exact', head: true })
    .gte('scraped_at', startOfDay)
    .lte('scraped_at', endOfDay);

  const { count: dealsPublished } = await supabase
    .from('deals')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'published')
    .gte('scraped_at', startOfDay)
    .lte('scraped_at', endOfDay);

  // Clicks
  const { data: clicks } = await supabase
    .from('click_events')
    .select('deal_id, channel, clicked_at')
    .gte('clicked_at', startOfDay)
    .lte('clicked_at', endOfDay);

  // Conversions
  const { data: conversions } = await supabase
    .from('conversions')
    .select('deal_id, channel, revenue')
    .gte('converted_at', startOfDay)
    .lte('converted_at', endOfDay);

  const totalClicks = clicks?.length ?? 0;
  const totalConversions = conversions?.length ?? 0;
  const totalRevenue = conversions?.reduce((sum, c) => sum + Number(c.revenue), 0) ?? 0;

  // Channel breakdown
  const channelBreakdown: Record<string, { clicks: number; conversions: number }> = {};
  for (const click of clicks ?? []) {
    const ch = click.channel ?? 'unknown';
    if (!channelBreakdown[ch]) channelBreakdown[ch] = { clicks: 0, conversions: 0 };
    channelBreakdown[ch]!.clicks++;
  }
  for (const conv of conversions ?? []) {
    const ch = conv.channel ?? 'unknown';
    if (!channelBreakdown[ch]) channelBreakdown[ch] = { clicks: 0, conversions: 0 };
    channelBreakdown[ch]!.conversions++;
  }

  // Best hour
  const hourCounts: Record<number, number> = {};
  for (const click of clicks ?? []) {
    const hour = new Date(click.clicked_at).getHours();
    hourCounts[hour] = (hourCounts[hour] ?? 0) + 1;
  }
  const bestHour = Object.entries(hourCounts).sort(([, a], [, b]) => b - a)[0]?.[0];

  // Best channel
  const bestChannel = Object.entries(channelBreakdown).sort(
    ([, a], [, b]) => b.clicks - a.clicks,
  )[0]?.[0] ?? 'none';

  // Top deals by clicks
  const dealClickCounts: Record<string, number> = {};
  for (const click of clicks ?? []) {
    if (click.deal_id) {
      dealClickCounts[click.deal_id] = (dealClickCounts[click.deal_id] ?? 0) + 1;
    }
  }
  const topDealIds = Object.entries(dealClickCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([id]) => id);

  const topDeals: DailyReport['topDeals'] = [];
  for (const id of topDealIds) {
    const { data: deal } = await supabase
      .from('deals')
      .select('product_name')
      .eq('id', id)
      .single();
    const convCount = conversions?.filter((c) => c.deal_id === id).length ?? 0;
    topDeals.push({
      name: deal?.product_name ?? 'Unknown',
      clicks: dealClickCounts[id] ?? 0,
      conversions: convCount,
    });
  }

  // Retailer breakdown
  const { data: retailerDeals } = await supabase
    .from('deals')
    .select('retailer, score')
    .gte('scraped_at', startOfDay)
    .lte('scraped_at', endOfDay);

  const retailerBreakdown: Record<string, { deals: number; avgScore: number }> = {};
  for (const d of retailerDeals ?? []) {
    if (!retailerBreakdown[d.retailer]) {
      retailerBreakdown[d.retailer] = { deals: 0, avgScore: 0 };
    }
    retailerBreakdown[d.retailer]!.deals++;
    retailerBreakdown[d.retailer]!.avgScore += d.score ?? 0;
  }
  for (const key of Object.keys(retailerBreakdown)) {
    const entry = retailerBreakdown[key]!;
    entry.avgScore = Math.round(entry.avgScore / entry.deals);
  }

  const report: DailyReport = {
    date: yesterdayStr,
    dealsScraped: dealsScraped ?? 0,
    dealsPublished: dealsPublished ?? 0,
    totalClicks,
    totalConversions,
    totalRevenue,
    topDeals,
    channelBreakdown,
    retailerBreakdown,
    bestHour: bestHour ? parseInt(bestHour) : 0,
    bestChannel,
  };

  // Persist report
  await supabase.from('daily_reports').upsert({
    report_date: yesterdayStr,
    deals_scraped: report.dealsScraped,
    deals_published: report.dealsPublished,
    total_clicks: report.totalClicks,
    total_conversions: report.totalConversions,
    total_revenue: report.totalRevenue,
    best_channel: report.bestChannel,
    best_hour: report.bestHour,
    breakdown: { channelBreakdown, retailerBreakdown, topDeals },
  }, { onConflict: 'report_date' });

  log.info({ date: yesterdayStr, totalClicks, totalConversions }, 'Daily report generated');
  return report;
}

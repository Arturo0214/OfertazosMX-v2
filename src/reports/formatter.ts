import type { DailyReport } from './types.js';
import { formatPrice } from '../shared/utils.js';

export function formatForTelegram(report: DailyReport): string {
  const lines = [
    `📊 *Reporte Diario — ${report.date}*`,
    '',
    `📦 Ofertas detectadas: *${report.dealsScraped}*`,
    `✅ Ofertas publicadas: *${report.dealsPublished}*`,
    `👆 Clics totales: *${report.totalClicks}*`,
    `💰 Conversiones: *${report.totalConversions}*`,
    `💵 Revenue: *${formatPrice(report.totalRevenue)}*`,
    '',
  ];

  if (report.topDeals.length > 0) {
    lines.push('🏆 *Top Ofertas:*');
    for (const deal of report.topDeals) {
      lines.push(`  • ${deal.name} — ${deal.clicks} clics, ${deal.conversions} conv.`);
    }
    lines.push('');
  }

  if (Object.keys(report.channelBreakdown).length > 0) {
    lines.push('📱 *Por Canal:*');
    for (const [channel, data] of Object.entries(report.channelBreakdown)) {
      lines.push(`  • ${channel}: ${data.clicks} clics, ${data.conversions} conv.`);
    }
    lines.push('');
  }

  if (Object.keys(report.retailerBreakdown).length > 0) {
    lines.push('🏪 *Por Tienda:*');
    for (const [retailer, data] of Object.entries(report.retailerBreakdown)) {
      lines.push(`  • ${retailer}: ${data.deals} ofertas, score prom. ${data.avgScore}`);
    }
    lines.push('');
  }

  lines.push(`⏰ Mejor hora: *${report.bestHour}:00*`);
  lines.push(`📢 Mejor canal: *${report.bestChannel}*`);

  return lines.join('\n');
}

export function formatForWhatsApp(report: DailyReport): string {
  const lines = [
    `📊 Reporte ${report.date}`,
    `📦 ${report.dealsScraped} detectadas | ✅ ${report.dealsPublished} publicadas`,
    `👆 ${report.totalClicks} clics | 💰 ${report.totalConversions} conv.`,
    `💵 Revenue: ${formatPrice(report.totalRevenue)}`,
  ];

  if (report.topDeals.length > 0) {
    lines.push('');
    lines.push('🏆 Top:');
    for (const deal of report.topDeals.slice(0, 3)) {
      lines.push(`• ${deal.name} (${deal.clicks} clics)`);
    }
  }

  lines.push('');
  lines.push(`⏰ Mejor hora: ${report.bestHour}:00 | 📢 ${report.bestChannel}`);

  return lines.join('\n');
}

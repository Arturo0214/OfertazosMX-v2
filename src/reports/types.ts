export interface DailyReport {
  date: string;
  dealsScraped: number;
  dealsPublished: number;
  totalClicks: number;
  totalConversions: number;
  totalRevenue: number;
  topDeals: Array<{ name: string; clicks: number; conversions: number }>;
  channelBreakdown: Record<string, { clicks: number; conversions: number }>;
  retailerBreakdown: Record<string, { deals: number; avgScore: number }>;
  bestHour: number;
  bestChannel: string;
}

export interface ReportOutput {
  report: DailyReport;
  telegramMarkdown: string;
  whatsappText: string;
}

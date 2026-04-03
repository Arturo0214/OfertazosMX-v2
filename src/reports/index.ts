import { generateReport } from './generator.js';
import { formatForTelegram, formatForWhatsApp } from './formatter.js';
import { sendAdminMessage } from '../channels/telegram.js';
import type { ReportOutput } from './types.js';
import { createChildLogger } from '../shared/logger.js';

const log = createChildLogger('reports');

export async function generateDailyReport(): Promise<ReportOutput> {
  const report = await generateReport();
  const telegramMarkdown = formatForTelegram(report);
  const whatsappText = formatForWhatsApp(report);

  // Send report to admin via Telegram
  await sendAdminMessage(telegramMarkdown);

  log.info({ date: report.date }, 'Daily report sent to admin');

  return { report, telegramMarkdown, whatsappText };
}

import TelegramBot from 'node-telegram-bot-api';
import { env } from '../config/env.js';
import { CATEGORIES } from '../config/constants.js';
import type { PublicationResult, DealForPublishing } from './types.js';
import { createChildLogger } from '../shared/logger.js';

const log = createChildLogger('channel:telegram');

let bot: TelegramBot | null = null;

function getBot(): TelegramBot {
  if (!bot) {
    bot = new TelegramBot(env.TELEGRAM_BOT_TOKEN, { polling: false });
  }
  return bot;
}

const categoryChannelMap = new Map<string, string>(
  CATEGORIES.map((c) => [c.slug, c.telegramChannel]),
);

export async function publishToTelegram(
  deal: DealForPublishing,
  copy: string,
  _shortUrl: string,
): Promise<PublicationResult> {
  try {
    const telegramBot = getBot();

    // Determine target channels
    const categoryChannel = categoryChannelMap.get(deal.category) ?? env.TELEGRAM_CHANNEL_GENERAL;
    const channels = [categoryChannel, env.TELEGRAM_CHANNEL_GENERAL].filter(
      (ch, i, arr) => arr.indexOf(ch) === i, // dedupe
    );

    let messageId: string | undefined;

    for (const channelId of channels) {
      try {
        if (deal.imageUrl) {
          const sent = await telegramBot.sendPhoto(channelId, deal.imageUrl, {
            caption: copy,
            parse_mode: 'Markdown',
          });
          messageId = String(sent.message_id);
        } else {
          const sent = await telegramBot.sendMessage(channelId, copy, {
            parse_mode: 'Markdown',
            disable_web_page_preview: false,
          });
          messageId = String(sent.message_id);
        }
      } catch (err) {
        log.error({ err, channelId }, 'Failed to send to Telegram channel');
      }
    }

    log.info({ deal: deal.productName, channels }, 'Published to Telegram');
    return { channel: 'telegram', status: 'sent', messageId };
  } catch (err) {
    log.error({ err }, 'Telegram publish failed');
    return { channel: 'telegram', status: 'failed', error: String(err) };
  }
}

export async function sendAdminMessage(text: string): Promise<void> {
  try {
    const telegramBot = getBot();
    await telegramBot.sendMessage(env.TELEGRAM_ADMIN_CHAT_ID, text, {
      parse_mode: 'Markdown',
    });
  } catch (err) {
    log.error({ err }, 'Failed to send admin message');
  }
}

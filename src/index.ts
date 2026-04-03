import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { logger } from './shared/logger.js';
import { runAllScrapers } from './scrapers/index.js';
import { scoreDeals } from './scoring/index.js';
import { generateCopyForDeal } from './copy-generation/index.js';
import { publishToChannels } from './channels/index.js';
import { handleClickRedirect } from './tracking/clicks.js';
import { handleConversionPostback } from './tracking/index.js';
import { generateDailyReport } from './reports/index.js';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Short link redirect
app.get('/r/:shortCode', async (req, res) => {
  try {
    await handleClickRedirect(req, res);
  } catch (error) {
    logger.error({ error }, 'Click redirect error');
    res.status(500).json({ error: 'Internal server error' });
  }
});

// API: Run scrapers
app.post('/api/scrape', async (_req, res) => {
  try {
    const result = await runAllScrapers();
    res.json(result);
  } catch (error) {
    logger.error({ error }, 'Scrape error');
    res.status(500).json({ error: 'Scrape failed' });
  }
});

// API: Score deals
app.post('/api/score', async (req, res) => {
  try {
    const { deals } = req.body as { deals: unknown[] };
    const result = await scoreDeals(deals);
    res.json(result);
  } catch (error) {
    logger.error({ error }, 'Scoring error');
    res.status(500).json({ error: 'Scoring failed' });
  }
});

// API: Generate copy for a deal
app.post('/api/generate-copy', async (req, res) => {
  try {
    const { deal } = req.body;
    const result = await generateCopyForDeal(deal);
    res.json(result);
  } catch (error) {
    logger.error({ error }, 'Copy generation error');
    res.status(500).json({ error: 'Copy generation failed' });
  }
});

// API: Publish deal to channels
app.post('/api/publish', async (req, res) => {
  try {
    const { deal, copy, shortUrl } = req.body;
    const result = await publishToChannels(deal, copy, shortUrl);
    res.json(result);
  } catch (error) {
    logger.error({ error }, 'Publish error');
    res.status(500).json({ error: 'Publish failed' });
  }
});

// API: Conversion postback webhook
app.post('/api/conversions/postback', async (req, res) => {
  try {
    await handleConversionPostback(req.body);
    res.json({ status: 'ok' });
  } catch (error) {
    logger.error({ error }, 'Conversion postback error');
    res.status(500).json({ error: 'Postback failed' });
  }
});

// API: Generate daily report
app.post('/api/reports/daily', async (_req, res) => {
  try {
    const report = await generateDailyReport();
    res.json(report);
  } catch (error) {
    logger.error({ error }, 'Report generation error');
    res.status(500).json({ error: 'Report generation failed' });
  }
});

// API: Get deal copy by channel
app.get('/api/deals/:id/copy', async (req, res) => {
  try {
    const { id } = req.params;
    const channel = req.query['channel'] as string | undefined;
    const { getSupabase } = await import('./db/client.js');
    const supabase = getSupabase();

    let query = supabase
      .from('publications')
      .select('*')
      .eq('deal_id', id);

    if (channel) {
      query = query.eq('channel', channel);
    }

    const { data, error } = await query;
    if (error) throw error;
    res.json({ publications: data });
  } catch (error) {
    logger.error({ error }, 'Get deal copy error');
    res.status(500).json({ error: 'Failed to get deal copy' });
  }
});

app.listen(env.PORT, () => {
  logger.info({ port: env.PORT, env: env.NODE_ENV }, 'OfertazosMX server started');
});

export default app;

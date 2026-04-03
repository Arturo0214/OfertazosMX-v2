import dotenv from 'dotenv';
dotenv.config();

import { createClient } from '@supabase/supabase-js';
import { CATEGORIES } from '../src/config/constants.js';

async function seed() {
  const url = process.env['SUPABASE_URL'];
  const key = process.env['SUPABASE_SERVICE_ROLE_KEY'];

  if (!url || !key) {
    console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
  }

  const supabase = createClient(url, key);

  const rows = CATEGORIES.map((c) => ({
    slug: c.slug,
    label: c.label,
    popularity_score: c.popularityScore,
    telegram_channel: c.telegramChannel,
  }));

  const { error } = await supabase.from('category_config').upsert(rows, { onConflict: 'slug' });

  if (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }

  console.log(`Seeded ${rows.length} categories successfully`);
}

seed().catch(console.error);

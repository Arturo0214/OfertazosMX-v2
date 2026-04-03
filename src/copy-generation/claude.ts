import Anthropic from '@anthropic-ai/sdk';
import { env } from '../config/env.js';
import type { ChannelCopy, CopyGenerationInput } from './types.js';
import { buildTikTokPrompt } from './prompts/tiktok.js';
import { buildWhatsAppPrompt } from './prompts/whatsapp.js';
import { buildTelegramPrompt } from './prompts/telegram.js';
import { buildInstagramPrompt } from './prompts/instagram.js';
import { createChildLogger } from '../shared/logger.js';
import { withRetry } from '../shared/retry.js';
import { CopyGenerationError } from '../shared/errors.js';

const log = createChildLogger('copy-generation');

let client: Anthropic | null = null;

function getClient(): Anthropic {
  if (!client) {
    client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  }
  return client;
}

const SYSTEM_PROMPT = `Eres un creador de contenido mexicano experto en ofertas y descuentos.
Tu estilo es informal, energetico, y genuino. Hablas como un mexicano real, no como un robot.
Conoces bien las tiendas de Mexico (Amazon MX, Walmart, Mercado Libre, Liverpool).
Tu objetivo es crear copies que generen urgencia y confianza para que la gente compre las ofertas.

IMPORTANTE: Responde SIEMPRE en formato JSON con esta estructura exacta:
{
  "tiktok": {
    "script": "el script completo del video",
    "hookLine": "los primeros 3 segundos del video"
  },
  "whatsapp": "el copy para WhatsApp",
  "telegram": "el copy para Telegram con markdown",
  "instagram": "el caption para Instagram"
}`;

export async function generateAllCopies(input: CopyGenerationInput): Promise<{ copy: ChannelCopy; tokensUsed: number }> {
  return withRetry(
    async () => {
      const anthropic = getClient();

      const userPrompt = `Genera copies para TODOS los canales de esta oferta:

${buildTikTokPrompt(input)}

---

${buildWhatsAppPrompt(input)}

---

${buildTelegramPrompt(input)}

---

${buildInstagramPrompt(input)}

Responde SOLO con el JSON, sin texto adicional.`;

      const response = await anthropic.messages.create({
        model: env.CLAUDE_MODEL,
        max_tokens: 1500,
        temperature: 0.8,
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: userPrompt }],
      });

      const textBlock = response.content.find((b) => b.type === 'text');
      if (!textBlock || textBlock.type !== 'text') {
        throw new CopyGenerationError('No text response from Claude');
      }

      // Parse JSON from response (handle markdown code blocks)
      let jsonStr = textBlock.text.trim();
      if (jsonStr.startsWith('```')) {
        jsonStr = jsonStr.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
      }

      const parsed = JSON.parse(jsonStr) as ChannelCopy;

      const tokensUsed =
        (response.usage?.input_tokens ?? 0) + (response.usage?.output_tokens ?? 0);

      log.info({ tokensUsed }, 'Copy generated successfully');

      return { copy: parsed, tokensUsed };
    },
    'generateCopies',
    { maxRetries: 2, initialDelayMs: 2000 },
  );
}

import type { CopyGenerationInput } from '../types.js';
import { formatPrice } from '../../shared/utils.js';

export function buildTelegramPrompt(input: CopyGenerationInput): string {
  return `Genera un copy para Telegram con formato Markdown sobre esta oferta.

PRODUCTO: ${input.productName}
TIENDA: ${input.retailer}
PRECIO ORIGINAL: ${formatPrice(input.originalPrice)}
PRECIO OFERTA: ${formatPrice(input.dealPrice)}
DESCUENTO: ${input.discountPct}%
LINK: ${input.shortUrl}

REGLAS:
- Usa MarkdownV2 de Telegram (bold con *, italic con _)
- 5-8 lineas maximo
- Incluye titulo en bold
- Precio original tachado (~precio~) y precio de oferta en bold
- Porcentaje de descuento destacado
- Incluye nombre de la tienda
- Breve descripcion del por que es buena oferta (1 linea)
- Link con texto "Ver oferta"
- Emojis moderados (2-3 max)`;
}

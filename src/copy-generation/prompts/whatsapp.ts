import type { CopyGenerationInput } from '../types.js';
import { formatPrice } from '../../shared/utils.js';

export function buildWhatsAppPrompt(input: CopyGenerationInput): string {
  return `Genera un copy para WhatsApp sobre esta oferta.

PRODUCTO: ${input.productName}
TIENDA: ${input.retailer}
PRECIO ORIGINAL: ${formatPrice(input.originalPrice)}
PRECIO OFERTA: ${formatPrice(input.dealPrice)}
DESCUENTO: ${input.discountPct}%
LINK: ${input.shortUrl}

REGLAS:
- Maximo 3-4 lineas
- Usa emojis relevantes (🔥💰🏃‍♂️⚡)
- Primera linea debe ser un gancho con emoji
- Incluye precio tachado y precio actual
- Incluye el link al final
- Tono informal pero no vulgar
- Ejemplo de formato:
  🔥 OFERTAZA: [Producto]
  ~~$X,XXX~~ → $X,XXX (-XX%)
  ⚡ [Tienda] | [Algo urgente]
  👉 [link]`;
}

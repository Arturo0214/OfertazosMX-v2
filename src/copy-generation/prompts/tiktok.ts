import type { CopyGenerationInput } from '../types.js';
import { formatPrice } from '../../shared/utils.js';

export function buildTikTokPrompt(input: CopyGenerationInput): string {
  return `Genera un script para TikTok de 20 segundos sobre esta oferta.

PRODUCTO: ${input.productName}
TIENDA: ${input.retailer}
PRECIO ORIGINAL: ${formatPrice(input.originalPrice)}
PRECIO OFERTA: ${formatPrice(input.dealPrice)}
DESCUENTO: ${input.discountPct}%
LINK: ${input.shortUrl}

REGLAS:
- Tono informal mexicano, como si hablaras con un amigo
- Gancho en los primeros 3 segundos (algo que haga que la gente se detenga)
- Menciona el descuento de forma impactante
- Termina con "link en mi bio" o "sigueme para mas ofertas"
- NO uses palabras formales como "adquiere" o "aprovecha esta oportunidad"
- USA expresiones como "no mames", "esta de locos", "corran", "se va a acabar"
- Maximo 50 palabras para el script completo`;
}

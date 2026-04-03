import type { CopyGenerationInput } from '../types.js';
import { formatPrice } from '../../shared/utils.js';

export function buildInstagramPrompt(input: CopyGenerationInput): string {
  return `Genera un caption para Instagram sobre esta oferta.

PRODUCTO: ${input.productName}
TIENDA: ${input.retailer}
PRECIO ORIGINAL: ${formatPrice(input.originalPrice)}
PRECIO OFERTA: ${formatPrice(input.dealPrice)}
DESCUENTO: ${input.discountPct}%
CATEGORIA: ${input.category}

REGLAS:
- 2-3 lineas de copy + hashtags
- Primera linea con gancho y emoji
- Menciona el descuento
- Incluye "Link en bio" al final
- 5-8 hashtags relevantes en Mexico (#ofertasmexico #descuentos #amazon etc.)
- Tono informal y energetico`;
}

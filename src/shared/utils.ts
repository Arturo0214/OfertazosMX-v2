import { format, toZonedTime } from 'date-fns-tz';

const MX_TIMEZONE = 'America/Mexico_City';

export function nowMexico(): Date {
  return toZonedTime(new Date(), MX_TIMEZONE);
}

export function formatMexicoDate(date: Date, fmt: string = 'yyyy-MM-dd HH:mm'): string {
  return format(toZonedTime(date, MX_TIMEZONE), fmt, { timeZone: MX_TIMEZONE });
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(price);
}

export function calculateDiscountPct(original: number, deal: number): number {
  if (original <= 0) return 0;
  return Math.round(((original - deal) / original) * 100);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + '...';
}

export function isHighConversionHour(hour?: number): boolean {
  const h = hour ?? nowMexico().getHours();
  return [12, 13, 14, 20, 21, 22].includes(h);
}

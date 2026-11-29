import type { TFunction } from 'i18next';
import i18n from '@/i18n';

export const KCAL_PER_GRAM = 1.32;

function resolveLocaleTag(): string {
  const lang = i18n.language || 'en';
  if (lang.startsWith('id')) return 'id-ID';
  if (lang.startsWith('ko')) return 'ko-KR';
  return 'en-US';
}

export function formatIdr(amount: number): string {
  const tag = resolveLocaleTag();
  if (tag === 'id-ID') {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(amount);
  }
  return `Rp ${new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(Math.round(amount))}`;
}

export function formatGram(grams: number): string {
  return `${new Intl.NumberFormat(resolveLocaleTag(), { maximumFractionDigits: 0 }).format(Math.round(grams))} g`;
}

export function formatKg(grams: number): string {
  return `${new Intl.NumberFormat(resolveLocaleTag(), {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(grams / 1000)} kg`;
}

export function formatPercent(value: number): string {
  return `${new Intl.NumberFormat(resolveLocaleTag(), {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value)}%`;
}

export function formatPowerVa(rawVa: string | number): string {
  const numeric =
    typeof rawVa === 'number'
      ? rawVa
      : Number(String(rawVa).replace(/[^\d]/g, '')) || 2200;
  return `${new Intl.NumberFormat(resolveLocaleTag(), { maximumFractionDigits: 0 }).format(numeric)} VA`;
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat(resolveLocaleTag(), {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}

export function translateBinLocation(t: TFunction, binId: string, fallback: string): string {
  return t(`storeData.locations.${binId}`, { defaultValue: fallback });
}

export function translateProxyLabel(t: TFunction, code: string, fallback: string): string {
  return t(`storeData.proxyLabels.${code}`, { defaultValue: fallback });
}

export function translateProxyRelation(t: TFunction, relation: string): string {
  return t(`storeData.relations.${relation}`, { defaultValue: relation });
}

const FACILITY_KEY_MAP: Record<string, string> = {
  'Unit Biokonversi BSF Kelurahan Tebet Timur': 'f1',
  'Rumah Kompos Sirkular RW 07': 'f2',
  'Sentra Maggot Koperasi Berdaya Selatan': 'f3',
};

export function translateFacility(t: TFunction, facility: string): string {
  const key = FACILITY_KEY_MAP[facility];
  return key ? t(`storeData.facilities.${key}`, { defaultValue: facility }) : facility;
}

export function translateContaminationNote(t: TFunction, note?: string): string | undefined {
  if (!note) return undefined;
  if (
    note === 'Ditemukan 1 bungkus saset sambal plastik pada lapisan atas.' ||
    note === 'Ditemukan bungkus saset plastik pada lapisan atas.'
  ) {
    return t('storeData.seededContamination');
  }
  return note;
}

export async function sha256Token(rawInput: string, salt = 'ZG-UU-PDP-2026'): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(`${salt}:${rawInput.trim()}`);
    const digest = await crypto.subtle.digest('SHA-256', data);
    const hex = Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase();
    return `#ZG-${hex.slice(0, 4)}-${hex.slice(4, 8)}`;
  }
  let h = 2166136261;
  const text = `${salt}:${rawInput}`;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const hex = (h >>> 0).toString(16).toUpperCase().padStart(8, '0');
  return `#ZG-${hex.slice(0, 4)}-${hex.slice(4, 8)}`;
}

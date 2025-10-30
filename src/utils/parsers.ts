const NUMBER_WITH_SUFFIX = /([\d,.]+)\s*([KMB]?)$/i;

export function parsePriceRange(
  raw: string | number | null | undefined
): { min: number | null; max: number | null } {
  if (raw === null || raw === undefined) {
    return { min: null, max: null };
  }

  if (typeof raw === 'number') {
    return { min: raw, max: raw };
  }

  const cleaned = raw
    .replace(/USD|\$/gi, '')
    .replace(/\s/g, '')
    .trim();

  if (!cleaned) {
    return { min: null, max: null };
  }

  const parts = cleaned.split('-');
  if (parts.length === 1) {
    const value = Number.parseFloat(parts[0]);
    return Number.isFinite(value) ? { min: value, max: value } : { min: null, max: null };
  }

  const min = Number.parseFloat(parts[0]);
  const max = Number.parseFloat(parts[1]);

  return {
    min: Number.isFinite(min) ? min : null,
    max: Number.isFinite(max) ? max : null
  };
}

export function parseShareCount(raw: string | number | null | undefined): number | null {
  if (raw === null || raw === undefined) {
    return null;
  }

  if (typeof raw === 'number') {
    return raw;
  }

  const trimmed = raw.replace(/shares/gi, '').replace(/,/g, '').trim();
  if (!trimmed) {
    return null;
  }

  const match = trimmed.match(NUMBER_WITH_SUFFIX);
  if (!match) {
    const numeric = Number.parseFloat(trimmed.replace(/[^\d.]/g, ''));
    return Number.isFinite(numeric) ? Math.round(numeric) : null;
  }

  const amount = Number.parseFloat(match[1].replace(/,/g, '.'));
  if (!Number.isFinite(amount)) {
    return null;
  }

  const suffix = match[2].toUpperCase();
  const multiplier =
    suffix === 'B' ? 1_000_000_000 : suffix === 'M' ? 1_000_000 : suffix === 'K' ? 1_000 : 1;

  return Math.round(amount * multiplier);
}

export function normalizeExchange(raw: string | null | undefined): string | null {
  if (!raw) {
    return null;
  }

  const cleaned = raw.trim().toUpperCase();
  const mappings: Record<string, string> = {
    NASDAQGS: 'NASDAQ',
    NASDAQGM: 'NASDAQ',
    NASDAQCM: 'NASDAQ',
    NYSEARCA: 'NYSE',
    NYSEAMERICAN: 'NYSE'
  };

  return mappings[cleaned] ?? cleaned;
}

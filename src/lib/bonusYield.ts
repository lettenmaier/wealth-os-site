export interface BonusYieldInput {
  deposit: string | number;
  days: string | number;
  bonus: string | number;
  benchmarkApy?: string | number;
}

export interface BonusYieldSuccess {
  ok: true;
  depositCents: number;
  bonusCents: number;
  days: number;
  holdingReturnFraction: number;
  holdingReturnFormatted: string;
  annualYieldFraction: number | null;
  annualYieldFormatted: string;
  annualYieldOverflow: boolean;
  benchmarkApyPercent: number | null;
  hysaEarningsCents: number | null;
  hysaEarningsFormatted: string | null;
  bonusEdgeCents: number | null;
  bonusEdgeFormatted: string | null;
}

export interface BonusYieldError {
  ok: false;
  error: string;
  field?: 'deposit' | 'days' | 'bonus' | 'benchmarkApy';
}

export type BonusYieldResult = BonusYieldSuccess | BonusYieldError;

const percentFormatter = new Intl.NumberFormat('en-US', {
  style: 'percent',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Parse a USD monetary string or number into exact integer cents.
 * Rejects negative values, non-numeric noise, >2 decimal digits, and unsafe integers.
 */
export function parseUsdToCents(raw: string | number): number | null {
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw) || raw < 0) return null;
    const str = raw.toString();
    if (/[eE]/.test(str)) return null;
    return parseUsdToCents(str);
  }

  const trimmed = raw.trim();
  if (!trimmed) return null;

  const cleaned = trimmed.replace(/^\$\s*/, '').replace(/,/g, '');
  if (!/^\d+(?:\.\d{1,2})?$/.test(cleaned)) {
    return null;
  }

  const [wholePart, fracPart = ''] = cleaned.split('.');
  const paddedFrac = fracPart.padEnd(2, '0');
  const cents = Number(wholePart) * 100 + Number(paddedFrac);

  if (!Number.isSafeInteger(cents)) {
    return null;
  }

  return cents;
}

/**
 * Parse holding period in integer days.
 * Rejects decimals, zero, negatives, and malformed strings.
 */
export function parseHoldingDays(raw: string | number): number | null {
  if (typeof raw === 'number') {
    if (!Number.isSafeInteger(raw) || raw < 1) return null;
    return raw;
  }

  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) {
    return null;
  }

  const days = Number(trimmed);
  if (!Number.isSafeInteger(days) || days < 1) {
    return null;
  }

  return days;
}

/**
 * Parse optional HYSA benchmark APY percentage (e.g. "4.00" -> 4.00).
 * Empty string yields `undefined` (optional benchmark omitted); invalid input returns `null`.
 */
export function parseBenchmarkApy(
  raw: string | number | undefined
): number | undefined | null {
  if (raw === undefined) return undefined;
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw) || raw < 0 || raw > 100) return null;
    return raw;
  }

  const trimmed = raw.trim();
  if (!trimmed) return undefined;

  const cleaned = trimmed.replace(/%$/, '').trim();
  if (!/^\d+(?:\.\d{1,4})?$/.test(cleaned)) {
    return null;
  }

  const apy = Number(cleaned);
  if (!Number.isFinite(apy) || apy < 0 || apy > 100) {
    return null;
  }

  return apy;
}

export function formatCurrencyCents(cents: number): string {
  return currencyFormatter.format(cents / 100);
}

/**
 * Compute holding-period return and bonus-equivalent annual yield using integer cents.
 */
export function calculateBonusYield(input: BonusYieldInput): BonusYieldResult {
  const depositCents = parseUsdToCents(input.deposit);
  if (depositCents === null || depositCents <= 0) {
    return {
      ok: false,
      field: 'deposit',
      error: 'Enter a positive required deposit (up to 2 decimal places).',
    };
  }

  const days = parseHoldingDays(input.days);
  if (days === null) {
    return {
      ok: false,
      field: 'days',
      error: 'Holding period must be a positive whole number of days.',
    };
  }

  const bonusCents = parseUsdToCents(input.bonus);
  if (bonusCents === null || bonusCents < 0) {
    return {
      ok: false,
      field: 'bonus',
      error: 'Enter a valid non-negative cash bonus (up to 2 decimal places).',
    };
  }

  const benchmarkApy = parseBenchmarkApy(input.benchmarkApy);
  if (benchmarkApy === null) {
    return {
      ok: false,
      field: 'benchmarkApy',
      error: 'Benchmark HYSA APY must be between 0% and 100%.',
    };
  }

  const holdingReturnFraction = bonusCents / depositCents;
  const holdingReturnFormatted = percentFormatter.format(holdingReturnFraction);

  const rawAnnualYield = Math.expm1((365 / days) * Math.log1p(holdingReturnFraction));
  const annualYieldOverflow = !Number.isFinite(rawAnnualYield) || rawAnnualYield > 1e9;
  const annualYieldFraction = annualYieldOverflow ? null : rawAnnualYield;
  const annualYieldFormatted = annualYieldOverflow
    ? 'Annual yield exceeds display range.'
    : percentFormatter.format(rawAnnualYield);

  let hysaEarningsCents: number | null = null;
  let hysaEarningsFormatted: string | null = null;
  let bonusEdgeCents: number | null = null;
  let bonusEdgeFormatted: string | null = null;

  if (benchmarkApy !== undefined) {
    hysaEarningsCents = Math.round(depositCents * (benchmarkApy / 100) * (days / 365));
    hysaEarningsFormatted = formatCurrencyCents(hysaEarningsCents);
    bonusEdgeCents = bonusCents - hysaEarningsCents;
    const prefix = bonusEdgeCents > 0 ? '+' : '';
    bonusEdgeFormatted = `${prefix}${formatCurrencyCents(bonusEdgeCents)}`;
  }

  return {
    ok: true,
    depositCents,
    bonusCents,
    days,
    holdingReturnFraction,
    holdingReturnFormatted,
    annualYieldFraction,
    annualYieldFormatted,
    annualYieldOverflow,
    benchmarkApyPercent: benchmarkApy ?? null,
    hysaEarningsCents,
    hysaEarningsFormatted,
    bonusEdgeCents,
    bonusEdgeFormatted,
  };
}

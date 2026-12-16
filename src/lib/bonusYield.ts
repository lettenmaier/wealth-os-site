export interface StudioInput {
  bonus: string | number;
  cash: string | number;
  days: string | number;
  apy: string | number;
  monthlyFee?: string | number;
}

export interface StudioSuccess {
  ok: true;
  bonusCents: number;
  cashCents: number;
  holdDays: number;
  apyPercent: number;
  monthlyFeeCents: number;
  feesCents: number;
  netCents: number;
  savingsCents: number;
  extraCents: number;
  netDollars: number;
  savingsDollars: number;
  extraDollars: number;
  yearlyRatePercent: number;
  netFormatted: string;
  savingsFormatted: string;
  extraFormatted: string;
  feesFormatted: string;
  yearlyRateFormatted: string;
}

export interface StudioError {
  ok: false;
  field: 'bonus' | 'cash' | 'days' | 'apy' | 'monthlyFee';
  error: string;
}

export type StudioResult = StudioSuccess | StudioError;

export function parseUsdToCents(
  raw: string | number | undefined,
  { blankAsZero = false }: { blankAsZero?: boolean } = {}
): number | null {
  if (raw === undefined) return blankAsZero ? 0 : null;
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw) || raw < 0) return null;
    const str = raw.toString();
    if (/[eE]/.test(str)) return null;
    return parseUsdToCents(str, { blankAsZero });
  }

  const trimmed = raw.trim();
  if (!trimmed) return blankAsZero ? 0 : null;

  const cleaned = trimmed.replace(/^\$\s*/, '').replace(/,/g, '');
  if (!/^\d+(?:\.\d{1,2})?$/.test(cleaned)) {
    return null;
  }

  const [wholePart, fracPart = ''] = cleaned.split('.');
  const cents = Number(wholePart) * 100 + Number(fracPart.padEnd(2, '0'));
  return Number.isSafeInteger(cents) ? cents : null;
}

export function parseWholeDays(raw: string | number): number | null {
  if (typeof raw === 'number') {
    return Number.isSafeInteger(raw) && raw >= 1 ? raw : null;
  }
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const days = Number(trimmed);
  return Number.isSafeInteger(days) && days >= 1 ? days : null;
}

export function parseRatePercent(raw: string | number): number | null {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) && raw >= 0 && raw <= 100 ? raw : null;
  }
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const cleaned = trimmed.replace(/%$/, '').trim();
  if (!/^\d+(?:\.\d{1,4})?$/.test(cleaned)) return null;
  const rate = Number(cleaned);
  return Number.isFinite(rate) && rate >= 0 && rate <= 100 ? rate : null;
}

export function formatWholeDollars(dollars: number): string {
  const abs = Math.abs(Math.round(dollars));
  const formatted = abs.toLocaleString('en-US');
  return dollars < 0 ? `-$${formatted}` : `$${formatted}`;
}

export function calculateBonusStudio(input: StudioInput): StudioResult {
  const bonusCents = parseUsdToCents(input.bonus);
  if (bonusCents === null || bonusCents < 0) {
    return { ok: false, field: 'bonus', error: 'Enter a bonus amount of $0 or more.' };
  }

  const cashCents = parseUsdToCents(input.cash);
  if (cashCents === null || cashCents <= 0) {
    return { ok: false, field: 'cash', error: 'Enter a cash deposit above $0.' };
  }

  const holdDays = parseWholeDays(input.days);
  if (holdDays === null) {
    return { ok: false, field: 'days', error: 'Enter whole hold days (1 or more).' };
  }

  const apyPercent = parseRatePercent(input.apy);
  if (apyPercent === null) {
    return { ok: false, field: 'apy', error: 'Enter a savings rate from 0% to 100%.' };
  }

  const monthlyFeeCents = parseUsdToCents(input.monthlyFee, { blankAsZero: false });
  if (monthlyFeeCents === null || monthlyFeeCents < 0) {
    return { ok: false, field: 'monthlyFee', error: 'Enter monthly fees of $0 or more.' };
  }

  // Exact brief formulas using integer cents underneath:
  // years = days / 365
  // savings = cash * apy * years
  // fees = monthlyFee * Math.ceil(days / 30)
  // net = bonus - fees
  // extra = net - savings
  // yearRate = net / cash / years
  const years = holdDays / 365;
  const savingsCents = Math.round(cashCents * (apyPercent / 100) * years);
  const months = Math.ceil(holdDays / 30);
  const feesCents = monthlyFeeCents * months;
  const netCents = bonusCents - feesCents;
  const extraCents = netCents - savingsCents;

  const netDollars = Math.round(netCents / 100);
  const savingsDollars = Math.round(savingsCents / 100);
  const extraDollars = Math.round(extraCents / 100);
  const feesDollars = Math.round(feesCents / 100);

  const rawYearRate = netCents / cashCents / years;
  const yearlyRatePercent = Number.isFinite(rawYearRate) ? Math.round(rawYearRate * 100) : 0;

  return {
    ok: true,
    bonusCents,
    cashCents,
    holdDays,
    apyPercent,
    monthlyFeeCents,
    feesCents,
    netCents,
    savingsCents,
    extraCents,
    netDollars,
    savingsDollars,
    extraDollars,
    yearlyRatePercent,
    netFormatted: formatWholeDollars(netDollars),
    savingsFormatted: formatWholeDollars(savingsDollars),
    extraFormatted: formatWholeDollars(extraDollars),
    feesFormatted: formatWholeDollars(feesDollars),
    yearlyRateFormatted: `${yearlyRatePercent < 0 ? '' : '~'}${yearlyRatePercent}%`,
  };
}

import type { Locale } from './locales';

const TAG: Record<Locale, string> = { bg: 'bg-BG', en: 'en-GB' };

/** Shown where a value is missing. Missing is never zero (rule 5). */
export const MISSING = '—';

/** Decimal text as it comes from the database and the API, or a whole number. */
export type Decimal = string | bigint;

const DECIMAL = /^-?\d+(\.\d+)?$/;

/**
 * A decimal, written for a person, with exactly `digits` places. The value
 * goes in as text, so it is rounded from its exact digits, half away from
 * zero (ADR 0003, point 6), and never through a floating-point number.
 */
export function formatDecimal(value: Decimal | null | undefined, locale: Locale, digits: number): string {
    if (value === null || value === undefined) return MISSING;
    const text = String(value);
    if (!DECIMAL.test(text)) throw new TypeError(`Not a decimal: ${JSON.stringify(text)}`);
    return new Intl.NumberFormat(TAG[locale], {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
        roundingMode: 'halfExpand',
        signDisplay: 'negative',
        useGrouping: 'always',
    }).format(text as Intl.StringNumericLiteral);
}

const EUR: Record<Locale, (amount: string) => string> = {
    bg: (amount) => `${amount}\u00A0€`,
    en: (amount) => (amount.startsWith('-') ? `-€${amount.slice(1)}` : `€${amount}`),
};

/** An amount in euro: «1 234,50 €» or "€1,234.50". */
export function formatEur(value: Decimal | null | undefined, locale: Locale): string {
    return value === null || value === undefined ? MISSING : EUR[locale](formatDecimal(value, locale, 2));
}

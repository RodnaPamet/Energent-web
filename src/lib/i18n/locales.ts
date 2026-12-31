/**
 * The languages of the product, and the one default.
 *
 * `DEFAULT_LOCALE` decides signed-out pages, `<html lang>`, unknown
 * recipients, jobs, refusals, crash pages and a person whose choice did not
 * load. There is no second constant for any of them, and nothing guesses a
 * language from a browser (ADR 0001, point 7).
 */
export const LOCALES = ['bg', 'en'] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'bg';

export const LOCALE_COOKIE = 'energent_locale';

export const LOCALE_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

export function isLocale(value: unknown): value is Locale {
    return typeof value === 'string' && (LOCALES as readonly string[]).includes(value);
}

/** Each language in its own words, so that a person can always find theirs. */
export const LOCALE_LABELS: Record<Locale, string> = {
    bg: 'Български',
    en: 'English',
};

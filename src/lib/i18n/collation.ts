import { DEFAULT_LOCALE } from './locales';

const collator = new Intl.Collator(DEFAULT_LOCALE, { numeric: true, sensitivity: 'base' });

/** The order of names and titles in every list: Bulgarian letters first by their alphabet, «Поле 2» before «Поле 10». */
export function compareNames(a: string, b: string): number {
    return collator.compare(a, b);
}

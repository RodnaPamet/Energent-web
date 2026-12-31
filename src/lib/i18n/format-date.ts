import type { Locale } from './locales';

/** Where people read the time, whatever zone the server or the phone has (ADR 0003, point 9). */
export const DISPLAY_TIME_ZONE = 'Europe/Sofia';

const TAG: Record<Locale, string> = { bg: 'bg-BG', en: 'en-GB' };

const STYLES = {
    /** 05.01.2027 г. */
    date: { day: '2-digit', month: '2-digit', year: 'numeric' },
    /** 5 януари 2027 г. */
    dateLong: { day: 'numeric', month: 'long', year: 'numeric' },
    /** 14:15 */
    time: { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' },
    dateTime: { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' },
    /** януари 2027 г. */
    month: { month: 'long', year: 'numeric' },
} as const satisfies Record<string, Intl.DateTimeFormatOptions>;

const cache = new Map<string, Intl.DateTimeFormat>();

/** A moment, written in the reader's language and in Sofia time. */
export function formatMoment(moment: Date, style: keyof typeof STYLES, locale: Locale): string {
    const key = `${locale}:${style}`;
    let format = cache.get(key);
    if (!format) {
        format = new Intl.DateTimeFormat(TAG[locale], { ...STYLES[style], timeZone: DISPLAY_TIME_ZONE });
        cache.set(key, format);
    }
    return format.format(moment);
}

'use client';

import { useSyncExternalStore } from 'react';

import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale, type Locale } from './locales';

/**
 * The texts of the error pages. They stand in code because a crash page must
 * not depend on what may have crashed: the message files and their provider.
 */
export const CRASH_COPY = {
    bg: {
        title: 'Нещо се обърка',
        body: 'Страницата не може да се покаже. Опитайте отново след малко.',
        again: 'Опитайте отново',
        code: 'Номер на грешката:',
    },
    en: {
        title: 'Something went wrong',
        body: 'This page cannot be shown. Please try again in a moment.',
        again: 'Try again',
        code: 'Error number:',
    },
} as const satisfies Record<Locale, Record<string, string>>;

export function readCrashLocale(): Locale {
    const cookie = document.cookie
        .split(';')
        .map((part) => part.trim())
        .find((part) => part.startsWith(`${LOCALE_COOKIE}=`))
        ?.slice(LOCALE_COOKIE.length + 1);
    return isLocale(cookie) ? cookie : DEFAULT_LOCALE;
}

const subscribe = () => () => {};
const onServer = (): Locale => DEFAULT_LOCALE;

export function useCrashCopy() {
    const locale = useSyncExternalStore(subscribe, readCrashLocale, onServer);
    return { locale, ...CRASH_COPY[locale] };
}

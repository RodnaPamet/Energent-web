'use server';

import { cookies } from 'next/headers';

import { LOCALE_COOKIE, LOCALE_COOKIE_MAX_AGE_SECONDS, isLocale } from './locales';

/** Keeps the language a person chose. Anything that is not one of ours is ignored. */
export async function setLocale(form: FormData): Promise<void> {
    const locale = form.get('locale');
    if (!isLocale(locale)) return;
    (await cookies()).set(LOCALE_COOKIE, locale, {
        maxAge: LOCALE_COOKIE_MAX_AGE_SECONDS,
        path: '/',
        sameSite: 'lax',
    });
}

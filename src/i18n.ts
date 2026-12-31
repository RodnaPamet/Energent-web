import { cookies } from 'next/headers';
import { getRequestConfig } from 'next-intl/server';

import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale } from '@/lib/i18n/locales';
import { messagesFor } from '@/lib/i18n/messages';
import { DISPLAY_TIME_ZONE } from '@/lib/i18n/format-date';

/** The language of a page: what the person chose, else Bulgarian. The browser's languages are not read. */
export default getRequestConfig(async () => {
    const chosen = (await cookies()).get(LOCALE_COOKIE)?.value;
    const locale = isLocale(chosen) ? chosen : DEFAULT_LOCALE;
    return { locale, messages: await messagesFor(locale), timeZone: DISPLAY_TIME_ZONE };
});

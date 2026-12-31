import { getLocale, getTranslations } from 'next-intl/server';

import { LOCALES, LOCALE_LABELS } from '@/lib/i18n/locales';
import { setLocale } from '@/lib/i18n/set-locale';

/** A plain form, so it also works before or without JavaScript. */
export async function LanguageSwitch() {
    const current = await getLocale();
    const t = await getTranslations('common.language');
    return (
        <form action={setLocale} aria-label={t('label')}>
            {LOCALES.map((locale) => (
                <button key={locale} type="submit" name="locale" value={locale} lang={locale} aria-pressed={locale === current}>
                    {LOCALE_LABELS[locale]}
                </button>
            ))}
        </form>
    );
}

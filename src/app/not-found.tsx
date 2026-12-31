import { getTranslations } from 'next-intl/server';

import { LanguageSwitch } from '@/components/LanguageSwitch';

export default async function NotFound() {
    const t = await getTranslations('errors.notFound');
    return (
        <>
            <header>
                <LanguageSwitch />
            </header>
            <main>
                <h1>{t('title')}</h1>
                <p>{t('body')}</p>
            </main>
        </>
    );
}

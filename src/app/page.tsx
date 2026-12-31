import { getTranslations } from 'next-intl/server';

import { LanguageSwitch } from '@/components/LanguageSwitch';

export default async function HomePage() {
    const t = await getTranslations('public');
    return (
        <>
            <header>
                <LanguageSwitch />
            </header>
            <main>
                <h1>{t('title')}</h1>
                <p>{t('description')}</p>
            </main>
        </>
    );
}

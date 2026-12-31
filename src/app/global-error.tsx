'use client';

import { CrashMessage } from '@/components/CrashMessage';
import { useCrashCopy } from '@/lib/i18n/crash-copy';

/** Replaces the whole page, the layout included, when the layout itself fails. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
    const { locale } = useCrashCopy();
    return (
        <html lang={locale}>
            <body>
                <CrashMessage digest={error.digest} reset={reset} />
            </body>
        </html>
    );
}

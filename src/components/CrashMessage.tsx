'use client';

import { useCrashCopy } from '@/lib/i18n/crash-copy';

export function CrashMessage({ digest, reset }: { digest?: string; reset: () => void }) {
    const copy = useCrashCopy();
    return (
        <main lang={copy.locale}>
            <h1>{copy.title}</h1>
            <p>{copy.body}</p>
            {digest ? (
                <p>
                    {copy.code} {digest}
                </p>
            ) : null}
            <button type="button" onClick={reset}>
                {copy.again}
            </button>
        </main>
    );
}

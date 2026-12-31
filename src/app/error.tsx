'use client';

import { CrashMessage } from '@/components/CrashMessage';

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
    return <CrashMessage digest={error.digest} reset={reset} />;
}

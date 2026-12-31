import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const config: NextConfig = {
    poweredByHeader: false,
    // Agents read CLAUDE.md; `next dev` must not write a second file.
    agentRules: false,
};

export default createNextIntlPlugin('./src/i18n.ts')(config);

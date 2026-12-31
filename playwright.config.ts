import { defineConfig } from '@playwright/test';

const port = Number(process.env.E2E_PORT ?? 3100);

/** The built app in an English browser: nobody has chosen a language yet, so every page must be Bulgarian. */
export default defineConfig({
    testDir: 'tests/e2e',
    fullyParallel: true,
    forbidOnly: Boolean(process.env.CI),
    retries: process.env.CI ? 1 : 0,
    reporter: 'list',
    use: {
        baseURL: `http://127.0.0.1:${port}`,
        locale: 'en-US',
        launchOptions: { executablePath: process.env.PW_CHROMIUM_PATH || undefined },
    },
    webServer: {
        command: `npm run start -- --port ${port} --hostname 127.0.0.1`,
        url: `http://127.0.0.1:${port}/`,
        reuseExistingServer: !process.env.CI,
    },
});

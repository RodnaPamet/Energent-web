import { expect, test } from '@playwright/test';

test('an English browser with no cookie gets Bulgarian pages', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'bg');
    await expect(page.getByRole('main')).toContainText('За собственици на слънчеви и вятърни централи.');
    await expect(page.getByRole('button', { name: 'Български' })).toHaveAttribute('aria-pressed', 'true');

    const answer = await page.goto('/няма-такава');
    expect(answer?.status()).toBe(404);
    await expect(page.locator('html')).toHaveAttribute('lang', 'bg');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Страницата не е намерена');
});

test('English is a choice, and it stays', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'English' }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await page.reload();
    await expect(page.getByRole('main')).toContainText('For owners of solar and wind plants.');
});

test('the choice also works without JavaScript', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, locale: 'en-US', baseURL });
    const page = await context.newPage();
    await page.goto('/');
    await page.getByRole('button', { name: 'English' }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await context.close();
});

test('a cookie that is not one of our languages is Bulgarian', async ({ context, page, baseURL }) => {
    await context.addCookies([{ name: 'energent_locale', value: 'de', url: baseURL }]);
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'bg');
});

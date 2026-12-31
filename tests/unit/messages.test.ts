import { DEFAULT_LOCALE, LOCALES, isLocale } from '@/lib/i18n/locales';
import { mergeOver, messagesFor, translateFor } from '@/lib/i18n/messages';

afterEach(() => jest.restoreAllMocks());

it('has one default, Bulgarian', () => {
    expect(DEFAULT_LOCALE).toBe('bg');
    expect(LOCALES[0]).toBe('bg');
    expect([isLocale('bg'), isLocale('en'), isLocale('de'), isLocale(undefined)]).toEqual([true, true, false, false]);
});

it('writes to a person whose language is not known in Bulgarian', async () => {
    await expect(translateFor(null, 'errors.notFound.title')).resolves.toBe('Страницата не е намерена');
    await expect(translateFor('en', 'errors.notFound.title')).resolves.toBe('Page not found');
});

it('shows the Bulgarian text where the English one is missing, and reports the key', () => {
    const missing = jest.fn();
    const merged = mergeOver({ a: 'едно', group: { b: 'две', c: 'три' } }, { group: { b: 'two' } }, missing);
    expect(merged).toEqual({ a: 'едно', group: { b: 'two', c: 'три' } });
    expect(missing.mock.calls.map(([key]: string[]) => key)).toEqual(['a', 'group.c']);
});

it('returns the key of a text that does not exist, and logs it once', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    await translateFor(null, 'errors.nope');
    await expect(translateFor(null, 'errors.nope')).resolves.toBe('errors.nope');
    expect(warn).toHaveBeenCalledTimes(1);
});

it('loads both languages with the same groups', async () => {
    expect(Object.keys(await messagesFor('en')).sort()).toEqual(Object.keys(await messagesFor('bg')).sort());
});

import { DEFAULT_LOCALE, type Locale } from './locales';

/**
 * The files of `messages/<locale>/`. A new group of texts is added here and in
 * both languages; `scripts/i18n-diff.mjs` fails when a file is missing here.
 */
export const BUNDLES = ['common', 'errors', 'public'] as const;

export type MessageTree = { [key: string]: string | MessageTree };

const cache = new Map<Locale, MessageTree>();

async function load(locale: Locale): Promise<MessageTree> {
    const hit = cache.get(locale);
    if (hit) return hit;
    const parts = await Promise.all(
        BUNDLES.map((bundle) => import(`../../../messages/${locale}/${bundle}.json`) as Promise<{ default: MessageTree }>),
    );
    const merged: MessageTree = Object.assign({}, ...parts.map((part) => part.default));
    cache.set(locale, merged);
    return merged;
}

/** `over` on top of `base`; every key that `over` lacks is reported once per load. */
export function mergeOver(base: MessageTree, over: MessageTree, missing: (key: string) => void, prefix = ''): MessageTree {
    const out: MessageTree = {};
    for (const key of new Set([...Object.keys(base), ...Object.keys(over)])) {
        const path = prefix ? `${prefix}.${key}` : key;
        const below = base[key];
        const above = over[key];
        if (typeof above === 'object') {
            out[key] = mergeOver(typeof below === 'object' ? below : {}, above, missing, path);
        } else if (above !== undefined) {
            out[key] = above;
        } else if (below !== undefined) {
            missing(path);
            out[key] = below;
        }
    }
    return out;
}

const reported = new Set<string>();

function reportOnce(event: 'i18n.shown_in_bulgarian' | 'i18n.key_missing', locale: Locale, key: string): void {
    const seen = `${event}:${locale}:${key}`;
    if (reported.has(seen)) return;
    reported.add(seen);
    // The logger comes with the platform files (1.1, third pull request).
    // eslint-disable-next-line no-console
    console.warn(JSON.stringify({ event, locale, key }));
}

/** All texts of a language. A text that only Bulgarian has is shown in Bulgarian, and logged. */
export async function messagesFor(locale: Locale): Promise<MessageTree> {
    const base = await load(DEFAULT_LOCALE);
    if (locale === DEFAULT_LOCALE) return base;
    return mergeOver(base, await load(locale), (key) => reportOnce('i18n.shown_in_bulgarian', locale, key));
}

function lookup(tree: MessageTree, key: string): string | undefined {
    let node: string | MessageTree | undefined = tree;
    for (const part of key.split('.')) {
        if (typeof node !== 'object') return undefined;
        node = node[part];
    }
    return typeof node === 'string' ? node : undefined;
}

/**
 * One text outside a page: a mail, a push, a job, a refusal. The caller names
 * the language of the person who will read it, or null when it is not known:
 * then it is Bulgarian.
 */
export async function translateFor(
    reader: Locale | null,
    key: string,
    values: Record<string, string | number> = {},
): Promise<string> {
    const locale = reader ?? DEFAULT_LOCALE;
    const text = lookup(await messagesFor(locale), key);
    if (text === undefined) {
        reportOnce('i18n.key_missing', locale, key);
        return key;
    }
    return text.replace(/\{(\w+)\}/g, (whole, name: string) => (name in values ? String(values[name]) : whole));
}

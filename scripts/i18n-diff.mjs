#!/usr/bin/env node
/**
 * Compares the texts of the two languages. Bulgarian is the reference.
 *
 *   node scripts/i18n-diff.mjs [--check] [--root <dir>]
 *
 * It lists, and with --check fails on:
 * - a key without a Bulgarian text, and one without an English text;
 * - different values in braces ({name}) in the two texts;
 * - a Bulgarian text equal to the English one, or without a Bulgarian letter,
 *   unless `messages/not-translated.json` names the key with a reason;
 * - an entry of that file which is no longer needed;
 * - a group of texts that stands in two files, or in another file per language;
 * - a file that `BUNDLES` in src/lib/i18n/messages.ts does not load.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const REFERENCE = 'bg';
const SECOND = 'en';

function flatten(tree, prefix = '', out = new Map()) {
    for (const [key, value] of Object.entries(tree)) {
        const path = prefix ? `${prefix}.${key}` : key;
        if (value && typeof value === 'object') flatten(value, path, out);
        else out.set(path, value);
    }
    return out;
}

function readLanguage(root, locale, problems) {
    const texts = new Map();
    const fileOf = new Map();
    const files = readdirSync(join(root, 'messages', locale)).filter((name) => name.endsWith('.json')).sort();
    for (const file of files) {
        const tree = JSON.parse(readFileSync(join(root, 'messages', locale, file), 'utf8'));
        for (const group of Object.keys(tree)) {
            if (fileOf.has(group)) problems.push(`${locale}: the group "${group}" stands in ${fileOf.get(group)} and in ${file}`);
            fileOf.set(group, file);
        }
        for (const [key, value] of flatten(tree)) texts.set(key, value);
    }
    return { texts, fileOf, files };
}

/** The names in the outermost braces: {name}, {count, plural, …}. */
export function placeholders(text) {
    const names = [];
    let depth = 0;
    for (let i = 0; i < text.length; i++) {
        if (text[i] === '{') {
            if (depth === 0) names.push(/^\s*(\w+)/.exec(text.slice(i + 1))?.[1] ?? '?');
            depth++;
        } else if (text[i] === '}') depth--;
    }
    return [...new Set(names)].sort().join(', ');
}

const hasLetters = (text) => /\p{L}/u.test(text.replace(/\{[^{}]*\}/g, ''));

export function compareLanguages(root) {
    const problems = [];
    const reference = readLanguage(root, REFERENCE, problems);
    const second = readLanguage(root, SECOND, problems);
    const listPath = join(root, 'messages', 'not-translated.json');
    const listed = new Map(Object.entries(existsSync(listPath) ? JSON.parse(readFileSync(listPath, 'utf8')) : {}));
    const used = new Set();

    for (const key of second.texts.keys()) if (!reference.texts.has(key)) problems.push(`no Bulgarian text: ${key}`);
    for (const [key, text] of reference.texts) {
        if (typeof text !== 'string' || !text.trim()) problems.push(`the Bulgarian text is empty: ${key}`);
        const other = second.texts.get(key);
        if (other === undefined) {
            problems.push(`no English text: ${key}`);
            continue;
        }
        if (typeof other !== 'string' || !other.trim()) problems.push(`the English text is empty: ${key}`);
        if (typeof text !== 'string' || typeof other !== 'string') continue;
        if (placeholders(text) !== placeholders(other)) problems.push(`different values in braces: ${key} (bg: ${placeholders(text) || 'none'}; en: ${placeholders(other) || 'none'})`);
        if (hasLetters(text) && (text === other || !/\p{Script=Cyrillic}/u.test(text))) {
            if (listed.get(key)?.trim?.()) used.add(key);
            else problems.push(`${text === other ? 'the Bulgarian text equals the English one' : 'the Bulgarian text has no Bulgarian letter'}: ${key}`);
        }
        if (/\p{Script=Cyrillic}/u.test(other)) problems.push(`the English text has Bulgarian letters: ${key}`);
    }
    for (const key of listed.keys()) if (!used.has(key)) problems.push(`messages/not-translated.json: not needed, or without a reason: ${key}`);
    for (const [group, file] of reference.fileOf) {
        const other = second.fileOf.get(group);
        if (other && other !== file) problems.push(`the group "${group}" stands in bg/${file} and in en/${other}`);
    }
    const loader = readFileSync(join(root, 'src/lib/i18n/messages.ts'), 'utf8');
    const bundles = [...(/BUNDLES = \[([^\]]*)\]/.exec(loader)?.[1] ?? '').matchAll(/'([^']+)'/g)].map((m) => `${m[1]}.json`).sort();
    for (const [locale, { files }] of [[REFERENCE, reference], [SECOND, second]]) {
        if (files.join() !== bundles.join()) problems.push(`messages/${locale} holds ${files.join(', ')}; BUNDLES loads ${bundles.join(', ') || 'nothing'}`);
    }
    return { keys: reference.texts.size, problems };
}

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
    const at = process.argv.indexOf('--root');
    const root = at > 0 ? resolve(process.argv[at + 1]) : resolve(import.meta.dirname, '..');
    const { keys, problems } = compareLanguages(root);
    for (const problem of problems) console.log(problem);
    console.log(`${keys} texts compared, ${problems.length} problem(s)`);
    if (keys === 0 || (problems.length && process.argv.includes('--check'))) process.exit(1);
}

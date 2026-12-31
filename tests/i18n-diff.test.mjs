import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';

import { placeholders } from '../scripts/i18n-diff.mjs';

const SCRIPT = resolve(import.meta.dirname, '../scripts/i18n-diff.mjs');

/** Runs the real command over a small catalogue. */
function run(bg, en, notTranslated = {}, bundles = "['common']") {
    const root = mkdtempSync(join(tmpdir(), 'energent-i18n-'));
    const write = (file, text) => {
        mkdirSync(dirname(join(root, file)), { recursive: true });
        writeFileSync(join(root, file), text);
    };
    const write1 = (locale, files) => {
        for (const [file, tree] of Object.entries(files)) write(`messages/${locale}/${file}.json`, JSON.stringify(tree));
    };
    write1('bg', bg);
    write1('en', en);
    write('messages/not-translated.json', JSON.stringify(notTranslated));
    write('src/lib/i18n/messages.ts', `export const BUNDLES = ${bundles} as const;`);
    const { status, stdout } = spawnSync(process.execPath, [SCRIPT, '--check', '--root', root], { encoding: 'utf8' });
    rmSync(root, { recursive: true });
    return { status, stdout };
}

const one = (text) => ({ common: { common: { key: text } } });

test('two whole languages pass', () => assert.equal(run(one('Месец {month}'), one('Month {month}')).status, 0));

for (const [what, expected, ...input] of [
    ['a removed Bulgarian text', /no Bulgarian text: common\.key/, { common: { common: { other: 'Друго' } } }, { common: { common: { key: 'Key', other: 'Other' } } }],
    ['a missing English text', /no English text: common\.key/, one('Ключ'), { common: { common: {} } }],
    ['an empty Bulgarian text', /the Bulgarian text is empty/, one(' '), one('Key')],
    ['a Bulgarian text copied from English', /equals the English one/, one('Save'), one('Save')],
    ['a Bulgarian text in Latin letters', /no Bulgarian letter/, one('Zapazi'), one('Save')],
    ['an English text in Bulgarian', /the English text has Bulgarian letters/, one('Запази'), one('Запази')],
    ['other values in braces', /different values in braces/, one('Месец {month}'), one('Month {m}')],
    ['a listed key that is not needed', /not needed/, one('Ключ'), one('Key'), { 'common.key': 'why' }],
    ['a listed key without a reason', /equals the English one/, one('Energent'), one('Energent'), { 'common.key': ' ' }],
    ['a group in two files', /stands in a\.json and in b\.json/, { a: { x: { k: 'А' } }, b: { x: { l: 'Б' } } }, { a: { x: { k: 'A' } }, b: { y: { l: 'B' } } }, {}, "['a', 'b']"],
    ['a file nobody loads', /BUNDLES loads common\.json/, { ...one('Ключ'), extra: { extra: { k: 'Е' } } }, { ...one('Key'), extra: { extra: { k: 'E' } } }],
]) {
    test(`fails on ${what}`, () => {
        const { status, stdout } = run(...input);
        assert.equal(status, 1);
        assert.match(stdout, expected);
    });
}

test('a listed key with a reason passes', () => assert.equal(run(one('Energent'), one('Energent'), { 'common.key': 'A name' }).status, 0));

test('reads the values inside plurals once', () => assert.equal(placeholders('{count, plural, one {# централа в {place}} other {#}} {name}'), 'count, name'));

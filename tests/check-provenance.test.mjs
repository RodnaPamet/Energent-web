import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { test } from 'node:test';

import { manifestProblems, page } from '../scripts/check-provenance.mjs';

const sources = ['RodnaPamet/islestone'];
const root = resolve(import.meta.dirname, '..');
const row = { target: 'package.json', repository: 'RodnaPamet/islestone', source: 'x.ts', commit: 'a'.repeat(40), sha256: 'b'.repeat(64), verdict: 'adapt', change: 'Names' };

test('a whole row passes and stands on the page', () => {
    assert.deepEqual(manifestProblems([row], root, sources), []);
    assert.match(page([row]), /\| `package\.json` \| `RodnaPamet\/islestone: x\.ts` \| `aaaaaaaaaaaa` \| adapt \| Names \|/);
});

for (const [what, change, expected] of [
    ['a target that is gone', { target: 'gone.ts' }, /the file is gone/],
    ['a short commit', { commit: 'abc' }, /no full commit/],
    ['a missing hash', { sha256: undefined }, /no SHA-256/],
    ['a repository that is not ours', { repository: 'someone/else' }, /not one of our source repositories/],
    ['an unknown verdict', { verdict: 'copy' }, /the verdict must be/],
    ['a missing note', { change: '' }, /no note/],
]) {
    test(`finds ${what}`, () => assert.match(manifestProblems([{ ...row, ...change }], root, sources).join(), expected));
}

test('finds a row listed twice', () => assert.match(manifestProblems([row, row], root, sources).join(), /listed twice/));

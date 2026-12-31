import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { checkDocs } from '../scripts/check-docs.mjs';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..');
const made = [];
after(() => made.forEach((d) => rmSync(d, { recursive: true, force: true })));

/** A copy of the real documents with one thing broken. */
function broken(change) {
  const root = mkdtempSync(join(tmpdir(), 'docs-'));
  made.push(root);
  for (const p of ['docs', 'groundwork', 'README.md', 'CLAUDE.md', 'PROVENANCE.md']) cpSync(join(REPO, p), join(root, p), { recursive: true });
  change({
    edit: (p, f) => writeFileSync(join(root, p), f(readFileSync(join(root, p), 'utf8'))),
    write: (p, t) => writeFileSync(join(root, p), t),
    remove: (p) => rmSync(join(root, p)),
  });
  return checkDocs(root);
}
const finds = (problems, pattern) => assert.ok(problems.some((p) => pattern.test(p)), `expected ${pattern} in:\n${problems.join('\n')}`);

test('the documents of this repository are in order', () => assert.deepEqual(checkDocs(REPO), []));
test('an untouched copy is in order, so each failure below comes from its planted error', () => assert.deepEqual(broken(() => {}), []));

test('a record missing from the index', () =>
  finds(broken(({ write }) => write('docs/adr/0099-forgotten.md', '# 0099 Forgotten\n\nStatus: Proposed\n')), /0099-forgotten\.md: missing from the index/));
test('a roadmap file missing from the index', () =>
  finds(broken(({ edit }) => edit('docs/roadmap/README.md', (t) => t.split('\n').filter((l) => !l.includes('phase-05.md')).join('\n'))), /phase-05\.md: missing from the index/));
test('an annex missing from the index', () =>
  finds(broken(({ write }) => write('docs/annexes/annex-f-extra.md', '# F\n')), /annex-f-extra\.md: missing from the index/));
test('a phase that is gone', () =>
  finds(broken(({ remove }) => remove('docs/roadmap/phase-07.md')), /phase-07\.md: missing$/));
test('an annex that is gone', () =>
  finds(broken(({ remove }) => remove('docs/annexes/annex-d-reuse.md')), /annex-d-….md: missing$/));
for (const status of ['Status: Maybe', 'Status: Accepted in part', 'Proposed', ''])
  test(`a status that is not allowed: "${status}"`, () =>
    finds(broken(({ edit }) => edit('docs/adr/0001-architecture-and-repositories.md', (t) => t.replace(/^Status:.*$/m, status))), /0001-.*the line after the title/));
test('an index that shows another status than the record', () =>
  finds(broken(({ edit }) => edit('docs/adr/0002-tenancy-and-roles.md', (t) => t.replace(/^Status:.*$/m, 'Status: Superseded by 0099'))), /0002-.*index does not show its status/));
test('two records with one number', () =>
  finds(broken(({ write }) => write('docs/adr/0001-again.md', '# 0001 Again\n\nStatus: Proposed\n')), /number 0001 is already used/));
test('a broken relative link', () =>
  finds(broken(({ edit }) => edit('README.md', (t) => `${t}\n[x](docs/nowhere.md)\n`)), /README\.md: broken link to docs\/nowhere\.md/));
test('a link that leaves the repository', () =>
  finds(broken(({ edit }) => edit('README.md', (t) => `${t}\n[x](../)\n`)), /broken link to \.\.\//));
test('an owner decision that is not listed', () =>
  finds(broken(({ edit }) => edit('groundwork/README.md', (t) => `${t}\nWaits for O99.\n`)), /groundwork\/README\.md: O99 is not in/));
test('a link or a number inside code is an example, not an error', () =>
  assert.deepEqual(broken(({ edit }) => edit('README.md', (t) => `${t}\n\`[x](nowhere.md) O99\`\n\n\`\`\`\n[y](gone.md) O98\n\`\`\`\n`)), []));

#!/usr/bin/env node
// Checks the documents of this repository. No dependencies.
// Usage: node scripts/check-docs.mjs [root]
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SKIP = new Set(['.git', 'node_modules']);
const STATUS = /^Status: (Proposed|Accepted|Superseded by \d{4})(?: \(\d{4}-\d{2}-\d{2}[^)]*\))?$/;

function markdownFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (SKIP.has(e.name)) return [];
    const path = join(dir, e.name);
    if (e.isDirectory()) return markdownFiles(path);
    return e.name.endsWith('.md') ? [path] : [];
  });
}

/** Code is not prose: a link or a number inside it is an example. */
const withoutCode = (text) => text.replace(/^(```|~~~)[\s\S]*?^\1/gm, '').replace(/`[^`\n]*`/g, '');

/** Targets of the relative links in a text, without anchor. */
function relativeLinks(text) {
  return [...withoutCode(text).matchAll(/\[[^\]]*\]\(([^()\s]+)\)/g)]
    .map((m) => m[1])
    .filter((t) => !/^([a-z][a-z0-9+.-]*:|#|\/\/)/i.test(t))
    .map((t) => decodeURIComponent(t.split('#')[0]));
}

const read = (root, path) => (existsSync(join(root, path)) ? readFileSync(join(root, path), 'utf8') : null);
const list = (root, path) => (existsSync(join(root, path)) ? readdirSync(join(root, path)) : []);

export function checkDocs(root) {
  const problems = [];
  const index = (indexPath, files) => {
    const text = read(root, indexPath);
    if (text === null) return problems.push(`${indexPath}: the index is missing`);
    const linked = new Set(relativeLinks(text).map((t) => relative(root, resolve(root, dirname(indexPath), t))));
    for (const f of files) if (!linked.has(f)) problems.push(`${f}: missing from the index ${indexPath}`);
  };

  // 1. Records: named and numbered, with a known status, in the index with the same status.
  const adrs = list(root, 'docs/adr').filter((f) => f.endsWith('.md') && f !== 'README.md');
  if (adrs.length === 0) problems.push('docs/adr: no records found');
  const adrIndex = read(root, 'docs/adr/README.md') ?? '';
  const numbers = new Map();
  for (const f of adrs) {
    const path = `docs/adr/${f}`;
    const n = /^(\d{4})-[a-z0-9-]+\.md$/.exec(f)?.[1];
    if (!n) { problems.push(`${path}: the name must be NNNN-short-title.md`); continue; }
    if (numbers.has(n)) problems.push(`${path}: number ${n} is already used by ${numbers.get(n)}`);
    numbers.set(n, f);
    const status = read(root, path).split('\n').slice(1).find((l) => l.trim() !== '')?.trim() ?? '';
    const m = STATUS.exec(status);
    if (!m) { problems.push(`${path}: the line after the title must be "Status: Proposed", "Accepted" or "Superseded by NNNN", optionally with a date`); continue; }
    const row = adrIndex.split('\n').find((l) => l.startsWith('|') && l.includes(`](${f})`));
    if (row && !row.split('|').some((c) => c.trim() === m[1])) problems.push(`${path}: the index does not show its status "${m[1]}"`);
  }
  index('docs/adr/README.md', adrs.map((f) => `docs/adr/${f}`));

  // 2. Roadmap: every file is in the index and every phase exists.
  const roadmap = list(root, 'docs/roadmap').filter((f) => f.endsWith('.md') && f !== 'README.md');
  const annexes = list(root, 'docs/annexes').filter((f) => f.endsWith('.md'));
  index('docs/roadmap/README.md', [...roadmap.map((f) => `docs/roadmap/${f}`), ...annexes.map((f) => `docs/annexes/${f}`)]);
  const wanted = ['front.md', ...Array.from({ length: 12 }, (_, i) => `phase-${String(i).padStart(2, '0')}.md`)];
  for (const f of wanted) if (!roadmap.includes(f)) problems.push(`docs/roadmap/${f}: missing`);
  for (const a of 'abcde') if (!annexes.some((f) => f.startsWith(`annex-${a}-`))) problems.push(`docs/annexes/annex-${a}-….md: missing`);

  // 3. Owner decisions: each O-number in use is listed.
  const decisions = read(root, 'docs/decisions.md');
  const listed = new Set([...(decisions ?? '').matchAll(/^\| (O\d+) \|/gm)].map((m) => m[1]));
  if (listed.size === 0) problems.push('docs/decisions.md: no owner decisions found');

  // 4. Every relative link leads to something inside the repository.
  for (const file of markdownFiles(root)) {
    const path = relative(root, file);
    const text = readFileSync(file, 'utf8');
    for (const target of relativeLinks(text)) {
      const full = resolve(dirname(file), target);
      if (relative(root, full).startsWith('..') || !existsSync(full)) problems.push(`${path}: broken link to ${target}`);
    }
    for (const o of new Set([...withoutCode(text).matchAll(/(?<![\w-])O\d{1,3}(?![\w-])/g)].map((m) => m[0]))) {
      if (!listed.has(o)) problems.push(`${path}: ${o} is not in docs/decisions.md`);
    }
  }
  return problems;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = resolve(process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), '..'));
  if (!existsSync(root) || !statSync(root).isDirectory()) { console.error(`Not a folder: ${root}`); process.exit(2); }
  const problems = checkDocs(root);
  for (const p of problems) console.error(p);
  console.log(problems.length ? `${problems.length} problem(s)` : `Documents are in order: ${markdownFiles(root).length} files checked`);
  process.exit(problems.length ? 1 : 0);
}

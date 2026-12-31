#!/usr/bin/env node
/**
 * The record of files taken from other repositories.
 *
 *   check-provenance.mjs render            write PROVENANCE.md from the manifest
 *   check-provenance.mjs render --check    fail when the page or the manifest is wrong
 *   check-provenance.mjs drift             list files that changed at their source since
 *
 * `provenance/manifest.json` is the one list. `drift` reads the public source
 * repositories and never fails on a change: it is something to read, and a
 * security fix something to port the same day.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const VERDICTS = ['port', 'adapt', 'pattern'];

const readManifest = (root) => JSON.parse(readFileSync(join(root, 'provenance/manifest.json'), 'utf8')).files;

export function page(files) {
    const rows = [...files].sort((a, b) => (`${a.target} ${a.source}` < `${b.target} ${b.source}` ? -1 : 1));
    return `# Provenance

Files that came from another repository. Made from \`provenance/manifest.json\` by \`npm run provenance:render\`; do not edit it by hand. Add the row in the same pull request as the file. Package dependencies are not listed: the licence gate checks them (Annex C.11).

\`port\`: copied, names changed. \`adapt\`: copied, then changed as noted. \`pattern\`: read, and written new. Third-party material inside a copied file keeps its notice, and the notice goes into \`NOTICE\`.

| File | Source | Commit | Verdict | What changed |
|---|---|---|---|---|
${rows.map((row) => `| \`${row.target}\` | \`${row.repository}: ${row.source}\` | \`${row.commit.slice(0, 12)}\` | ${row.verdict} | ${row.change} |`).join('\n')}
`;
}

export function manifestProblems(files, root) {
    const problems = [];
    const seen = new Set();
    for (const row of files) {
        const name = `${row.target} from ${row.source}`;
        if (seen.has(name)) problems.push(`listed twice: ${name}`);
        seen.add(name);
        if (!existsSync(join(root, row.target))) problems.push(`the file is gone: ${row.target}`);
        if (!/^[0-9a-f]{40}$/.test(row.commit ?? '')) problems.push(`no full commit: ${name}`);
        if (!/^[0-9a-f]{64}$/.test(row.sha256 ?? '')) problems.push(`no SHA-256 of the source: ${name}`);
        if (!VERDICTS.includes(row.verdict)) problems.push(`the verdict must be ${VERDICTS.join(', ')}: ${name}`);
        if (!row.change?.trim()) problems.push(`no note on what changed: ${name}`);
    }
    return problems;
}

async function drift(files) {
    const results = await Promise.all(
        files.map(async (row) => {
            const name = `\`${row.repository}: ${row.source}\`, used in \`${row.target}\``;
            try {
                const answer = await fetch(`https://raw.githubusercontent.com/${row.repository}/HEAD/${row.source}`, { signal: AbortSignal.timeout(30_000) });
                if (answer.status === 404) return { changed: `${name}: no longer there` };
                if (!answer.ok) return { unread: `${name}: HTTP ${answer.status}` };
                const now = createHash('sha256').update(Buffer.from(await answer.arrayBuffer())).digest('hex');
                return now === row.sha256 ? {} : { changed: name };
            } catch (error) {
                return { unread: `${name}: ${error.message}` };
            }
        }),
    );
    const changed = results.flatMap((r) => r.changed ?? []);
    const unread = results.flatMap((r) => r.unread ?? []);
    console.log(`${files.length} files, ${changed.length} changed at the source, ${unread.length} not read`);
    for (const line of changed) console.log(`- ${line}`);
    for (const line of unread) console.log(`- not read: ${line}`);
}

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
    const root = resolve(import.meta.dirname, '..');
    const files = readManifest(root);
    const [command, flag] = process.argv.slice(2);
    if (command === 'drift') await drift(files);
    else if (command === 'render' && !flag) writeFileSync(join(root, 'PROVENANCE.md'), page(files));
    else if (command === 'render' && flag === '--check') {
        const problems = manifestProblems(files, root);
        if (readFileSync(join(root, 'PROVENANCE.md'), 'utf8') !== page(files)) problems.push('PROVENANCE.md is out of date: run npm run provenance:render');
        for (const problem of problems) console.log(problem);
        console.log(`${files.length} files recorded, ${problems.length} problem(s)`);
        if (problems.length) process.exit(1);
    } else {
        console.log('usage: check-provenance.mjs render [--check] | drift');
        process.exit(2);
    }
}

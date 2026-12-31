import * as fs from 'node:fs';
import * as path from 'node:path';

import { gitFiles, REPO_ROOT } from '../helpers/git-files';

/** An action named by a tag runs whatever its owner puts behind the tag tomorrow. */
const unpinned = (workflow: string) => [...workflow.matchAll(/^\s*(?:- )?uses:\s*(\S+)(.*)$/gm)].filter(([, name = '', rest = '']) => !name.startsWith('./') && !(/@[0-9a-f]{40}$/.test(name) && /#\s*v\d/.test(rest))).map(([, name]) => name);

const workflows = gitFiles(REPO_ROOT).filter((file) => /^\.github\/workflows\/.*\.ya?ml$/.test(file));

it('every action is pinned to a commit', () => {
    expect(workflows.length).toBeGreaterThan(0);
    expect(workflows.flatMap((file) => unpinned(fs.readFileSync(path.join(REPO_ROOT, file), 'utf8')))).toEqual([]);
});

it('catches one that is not', () => {
    expect(unpinned('steps:\n  - uses: actions/checkout@v7\n  - uses: ./.github/actions/own\n')).toEqual(['actions/checkout@v7']);
});

it('every package version is exact', () => {
    const manifest = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8')) as Record<string, Record<string, string>>;
    const versions = Object.entries({ ...manifest.dependencies, ...manifest.devDependencies });
    expect(versions.length).toBeGreaterThan(20);
    expect(versions.filter(([, version]) => !/^\d+\.\d+\.\d+$/.test(version))).toEqual([]);
});

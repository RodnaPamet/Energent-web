import * as fs from 'node:fs';
import * as path from 'node:path';

import { gitFiles, REPO_ROOT } from '../helpers/git-files';
import { oldNameInPath, oldNamesInCode, oldNamesInText, PRODUCT_NAMES } from '../helpers/names';

const read = (file: string) => fs.readFileSync(path.join(REPO_ROOT, file), 'utf8');
const files = gitFiles(REPO_ROOT);
/** Everything that is ours to name. Documents, the provenance record and the gate's fixtures are not code. */
const ours = files.filter((file) => /^(src|scripts|prisma|messages|\.github)\/|^[^/]+\.(ts|mjs|json|yaml)$/.test(file) && file !== 'package-lock.json');

const SQL_AND_PRISMA_COMMENTS = /\/\/[^\n]*|--[^\n]*|\/\*[\s\S]*?\*\//g;

describe('names of former products', () => {
    it('reads the files it should', () => {
        expect(ours).toEqual(expect.arrayContaining(['package.json', 'src/i18n.ts', 'messages/bg/common.json', 'prisma/schema/base.prisma']));
    });

    it('finds none in our identifiers, routes, keys and file names', () => {
        const problems = ours.flatMap((file) => {
            if (/\.(ts|tsx|mts|mjs|js)$/.test(file)) return [...oldNameInPath(file), ...oldNamesInCode(file, read(file))];
            if (/\.(prisma|sql)$/.test(file)) return [...oldNameInPath(file), ...oldNamesInText(file, read(file), SQL_AND_PRISMA_COMMENTS)];
            if (/\.json$/.test(file)) {
                const keys: string[] = [];
                JSON.parse(read(file), (key, value: unknown) => {
                    keys.push(key);
                    return value;
                });
                return [...oldNameInPath(file), ...oldNamesInText(file, keys.join('\n'), /$^/g)];
            }
            return oldNameInPath(file);
        });
        expect(problems).toEqual([]);
    });

    it('finds none in a text for people', () => {
        const texts = files.filter((file) => file.startsWith('messages/')).map(read);
        texts.push(read('src/lib/i18n/crash-copy.ts'));
        expect(texts.filter((text) => PRODUCT_NAMES.test(text))).toEqual([]);
    });
});

describe('the guard catches what is planted', () => {
    const caught = (source: string) => oldNamesInCode('planted.ts', source).map((problem) => problem.name);

    it.each([
        ['an identifier', 'const tenantId = 1;', ['tenantId']],
        ['a property', 'const x = { farmName: 1 };', ['farmName']],
        ['a private member', 'class A { #tenant = 1; }', ['#tenant']],
        ['a header', "const h = 'x-agrent-client';", ['x-agrent-client']],
        ['a cookie', "const c = 'inflect_session';", ['inflect_session']],
        ['a route in a template', 'const r = `/api/farm/${id}`;', ['/api/farm/']],
        ['one of our own modules', "import { a } from '@/lib/tenant-context';", ['@/lib/tenant-context']],
    ])('%s', (_what, source, expected) => expect(caught(source)).toEqual(expected));

    it('a table and a column, but not a comment', () => {
        expect(oldNamesInText('a.prisma', '// a farm\nmodel Tenant {\n  farmId String\n}', SQL_AND_PRISMA_COMMENTS)).toEqual([
            { file: 'a.prisma', line: 2, name: 'Tenant' },
            { file: 'a.prisma', line: 3, name: 'farmId' },
        ]);
    });

    it('a file name', () => expect(oldNameInPath('src/lib/tenant.ts')).toHaveLength(1));
});

describe('the guard lets through what is right', () => {
    it.each([
        ['ordinary English', "const text = 'Your wind farm was added';"],
        ['a comment', '// ported from the farm app\nconst plant = 1;'],
        ['a name that a library chose', "import { tenantOf } from 'some-library';\ntenantOf();"],
    ])('%s', (_what, source) => expect(oldNamesInCode('planted.ts', source)).toEqual([]));
});

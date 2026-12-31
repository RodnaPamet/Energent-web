import * as fs from 'node:fs';
import * as path from 'node:path';

import ts from 'typescript';

import { gitFiles, REPO_ROOT } from '../helpers/git-files';

const read = (file: string) => fs.readFileSync(path.join(REPO_ROOT, file), 'utf8');
const code = gitFiles(REPO_ROOT).filter((file) => /^src\/.*\.tsx?$/.test(file));

const LOCALES_FILE = 'src/lib/i18n/locales.ts';
/** The crash pages may not depend on the message files, so their texts stand in code. */
const TEXTS_IN_CODE = [LOCALES_FILE, 'src/lib/i18n/crash-copy.ts'];

const parse = (source: string) => ts.createSourceFile('a.tsx', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);

function nodes(source: string): ts.Node[] {
    const out: ts.Node[] = [];
    const visit = (node: ts.Node) => {
        out.push(node);
        ts.forEachChild(node, visit);
    };
    visit(parse(source));
    return out;
}

/** Ways to fall back to English, or to guess a language. */
function englishDefaults(source: string): string[] {
    return nodes(source)
        .filter((node): node is ts.StringLiteralLike => ts.isStringLiteralLike(node))
        .map((node) => node.text)
        .filter((text) => /^(en|en-US|accept-language)$/i.test(text));
}

const SHOWN = new Set(['title', 'placeholder', 'aria-label', 'aria-description', 'alt', 'label', 'content']);
const isCopy = (text: string) => /\p{L}{2,}/u.test(text);

/** Texts for people that stand in code instead of the message files. */
function textsInCode(source: string): string[] {
    return nodes(source).flatMap((node) => {
        if (ts.isJsxText(node) && isCopy(node.text)) return [node.text.trim()];
        if (ts.isJsxExpression(node) && node.expression && ts.isStringLiteralLike(node.expression) && !ts.isJsxAttribute(node.parent) && isCopy(node.expression.text)) return [node.expression.text];
        if (ts.isJsxAttribute(node) && SHOWN.has(node.name.getText()) && node.initializer) {
            const value = ts.isJsxExpression(node.initializer) ? node.initializer.expression : node.initializer;
            return value && ts.isStringLiteralLike(value) && isCopy(value.text) ? [value.text] : [];
        }
        // Any Bulgarian sentence belongs to the message files, wherever it stands.
        if (ts.isStringLiteralLike(node) && !ts.isJsxAttribute(node.parent) && !ts.isJsxExpression(node.parent) && /\p{Script=Cyrillic}/u.test(node.text)) return [node.text];
        return [];
    });
}

/** Keys a file asks for, as `group.key`: `getTranslations('a.b')` then `t('c')`, and `translateFor(who, 'a.b.c')`. */
function askedKeys(source: string): string[] {
    const groups = new Map<string, string>();
    const keys: string[] = [];
    for (const node of nodes(source)) {
        if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer) {
            const call = ts.isAwaitExpression(node.initializer) ? node.initializer.expression : node.initializer;
            if (ts.isCallExpression(call) && /^(getTranslations|useTranslations)$/.test(call.expression.getText())) {
                const group = call.arguments[0];
                groups.set(node.name.text, group && ts.isStringLiteralLike(group) ? `${group.text}.` : '');
            }
        }
    }
    for (const node of nodes(source)) {
        if (!ts.isCallExpression(node)) continue;
        const called = node.expression.getText();
        const [first, second] = node.arguments;
        if (called === 'translateFor' && second && ts.isStringLiteralLike(second)) keys.push(second.text);
        else if (groups.has(called) && first && ts.isStringLiteralLike(first)) keys.push(`${groups.get(called)}${first.text}`);
    }
    return keys;
}

function bulgarianKeys(): Set<string> {
    const keys = new Set<string>();
    const walk = (tree: object, prefix: string) => {
        for (const [key, value] of Object.entries(tree)) {
            if (typeof value === 'object' && value) walk(value as object, `${prefix}${key}.`);
            else keys.add(`${prefix}${key}`);
        }
    };
    for (const file of fs.readdirSync(path.join(REPO_ROOT, 'messages/bg'))) walk(JSON.parse(read(`messages/bg/${file}`)) as object, '');
    return keys;
}

describe('Bulgarian is the default everywhere', () => {
    it('reads the code', () => expect(code).toEqual(expect.arrayContaining([LOCALES_FILE, 'src/app/layout.tsx'])));

    it('nothing falls back to English or asks the browser', () => {
        expect(code.filter((file) => file !== LOCALES_FILE).filter((file) => englishDefaults(read(file)).length)).toEqual([]);
    });

    it.each(["const locale = chosen ?? 'en';", "headers().get('Accept-Language')", "new Intl.NumberFormat('en-US')"])('catches %s', (source) =>
        expect(englishDefaults(source)).toHaveLength(1),
    );
});

describe('texts for people stand in the message files', () => {
    it('finds none in code', () => {
        const found = code.filter((file) => !TEXTS_IN_CODE.includes(file)).flatMap((file) => textsInCode(read(file)).map((text) => `${file}: ${text}`));
        expect(found).toEqual([]);
    });

    it.each(['<p>Hello there</p>', '<p>{"Hello"}</p>', '<img alt="A plant" />', '<img alt={"A plant"} />', "const x = 'Няма данни';", 'const x = `Няма данни`;'])('catches %s', (source) =>
        expect(textsInCode(source)).toHaveLength(1),
    );
    it.each(['<p>{t("title")}</p>', '<p className="wide">—</p>', "const kind = 'solar';"])('lets %s through', (source) => expect(textsInCode(source)).toEqual([]));
});

describe('every key that code asks for exists', () => {
    const known = bulgarianKeys();

    it('in Bulgarian', () => {
        const asked = code.flatMap((file) => askedKeys(read(file)).map((key) => ({ file, key })));
        expect(asked.length).toBeGreaterThan(4);
        expect(asked.filter(({ key }) => !known.has(key))).toEqual([]);
    });

    it('catches a key that does not exist', () => {
        const source = "async function a() { const t = await getTranslations('public'); t('title'); t('nope'); translateFor(null, 'errors.nope'); }";
        expect(askedKeys(source).filter((key) => !known.has(key))).toEqual(['public.nope', 'errors.nope']);
    });
});

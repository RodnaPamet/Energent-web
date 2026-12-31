import * as path from 'node:path';

import ts from 'typescript';

/**
 * Words of the products our code came from. None may stand in our own
 * identifiers, routes, headers, cookies, keys, file or table names: a plant is
 * `Plant`, wind included, and a customer is `Company`.
 */
const OLD_NAMES = /agrent|inflect|islestone|farm|tenant/i;

/** Names of other products that no person may ever read on a screen. */
export const PRODUCT_NAMES = /agrent|inflect|islestone/i;

export interface NameProblem {
    file: string;
    line: number;
    name: string;
}

/**
 * Text for people has spaces in it, and "wind farm" is ordinary English
 * there. A string without a space is a key, a route, a header or a value.
 */
const isTechnical = (text: string) => !/\s/.test(text);

/** The names in one TypeScript or JavaScript file that carry an old word. Comments are not read. */
export function oldNamesInCode(file: string, source: string): NameProblem[] {
    const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
    const problems: NameProblem[] = [];
    const fromLibraries = new Set<string>();
    const add = (node: ts.Node, name: string) =>
        problems.push({ file, line: tree.getLineAndCharacterOfPosition(node.getStart(tree)).line + 1, name });

    const visit = (node: ts.Node) => {
        if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier) && !/^(\.|@\/)/.test(node.moduleSpecifier.text)) {
            // What a library calls its own things is not ours to change.
            const bindings = node.importClause?.namedBindings;
            if (bindings && ts.isNamedImports(bindings)) {
                for (const item of bindings.elements) fromLibraries.add((item.propertyName ?? item.name).text);
            }
            return;
        }
        if ((ts.isIdentifier(node) || ts.isPrivateIdentifier(node)) && OLD_NAMES.test(node.text) && !fromLibraries.has(node.text)) add(node, node.text);
        if ((ts.isStringLiteralLike(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) && isTechnical(node.text) && OLD_NAMES.test(node.text)) {
            add(node, node.text);
        }
        ts.forEachChild(node, visit);
    };
    visit(tree);
    return problems;
}

/** The same for a file whose every name is ours: Prisma, SQL, JSON keys. `strip` removes its comments. */
export function oldNamesInText(file: string, source: string, strip: RegExp): NameProblem[] {
    return source
        .replace(strip, (comment) => comment.replace(/[^\n]/g, ' '))
        .split('\n')
        .flatMap((text, at) => (text.match(/[\w$.-]+/g) ?? []).filter((word) => OLD_NAMES.test(word)).map((name) => ({ file, line: at + 1, name })));
}

export function oldNameInPath(file: string): NameProblem[] {
    return OLD_NAMES.test(file) ? [{ file, line: 0, name: path.basename(file) }] : [];
}

import { dirname, join, resolve, sep } from "node:path";
import ts from "typescript";

/** The two `src` folders, before and after a change. */
type Versions = {
    oldSource: string;
    newSource: string;
};

const OPTIONS: ts.CompilerOptions = {
    target: ts.ScriptTarget.ES2022,
    lib: ["lib.es2023.d.ts", "lib.dom.d.ts", "lib.dom.iterable.d.ts"],
    types: [],
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    jsx: ts.JsxEmit.ReactJSX,
    strict: true,
    skipLibCheck: true,
    noEmit: true,
};

/** Everything an app could write with the old version that the new version does not take anymore. */
export function findBreaks({ oldSource, newSource }: Versions): string[] {
    const oldIndex = resolve(oldSource, "index.ts");
    const newIndex = resolve(newSource, "index.ts");
    const program = ts.createProgram([oldIndex, newIndex], OPTIONS);

    const oldPaths = listPaths(program, oldIndex);
    const newPaths = listPaths(program, newIndex);
    const removed = [...oldPaths].filter((path) => !newPaths.has(path));

    // Below something that is gone, everything else is gone too
    const removedFirst = removed.filter(
        (path) => !removed.some((other) => path !== other && path.startsWith(`${other}.`)),
    );

    return [
        ...removedFirst.map((path) => `${path} is gone`),
        ...findRefusedUses(program, oldIndex, newIndex),
    ];
}

/** `--ui-` variables that apps may use and that are gone. */
export function findRemovedVariables(oldCss: string, newCss: string): string[] {
    const kept = listVariables(newCss);
    return [...listVariables(oldCss)].filter((name) => !kept.has(name)).map((name) => `${name} is gone`);
}

function listVariables(css: string): Set<string> {
    return new Set(css.match(/--ui-[\w-]+(?=\s*:)/g));
}

/**
 * Every name an app can write, such as `Table`, `Table.columns` and `Table.columns.align`. TypeScript
 * alone does not notice a removed optional name, because the old props still fit without it.
 */
function listPaths(program: ts.Program, index: string): Set<string> {
    const checker = program.getTypeChecker();
    const folder = dirname(index) + sep;
    const paths = new Set<string>();

    for (const symbol of listExports(program, index)) {
        paths.add(symbol.name);

        const type = isValue(symbol)
            ? checker.getTypeOfSymbol(symbol)
            : checker.getDeclaredTypeOfSymbol(symbol);
        visit(type, symbol.name, []);
    }
    return paths;

    function visit(type: ts.Type, path: string, parents: ts.Type[]) {
        // A type can contain itself, such as a tree
        if (parents.includes(type)) {
            return;
        }
        const next = [...parents, type];

        if (type.isUnionOrIntersection()) {
            type.types.forEach((part) => visit(part, path, next));
        }

        if (checker.isArrayType(type) || checker.isTupleType(type)) {
            const parts = checker.getTypeArguments(type as ts.TypeReference);
            parts.forEach((part) => visit(part, path, next));
            return;
        }

        // The props of a component, and what a callback gives to the app
        for (const signature of type.getCallSignatures()) {
            for (const parameter of signature.parameters) {
                visit(checker.getTypeOfSymbol(parameter), path, next);
            }
        }

        for (const property of type.getProperties()) {
            const isOwn = property.declarations?.some((declaration) =>
                declaration.getSourceFile().fileName.startsWith(folder),
            );
            const isProp = parents.length > 0 && path.indexOf(".") === -1;

            // Props of the browser count for a component, but not what is inside them
            if (isOwn || isProp) {
                paths.add(`${path}.${property.name}`);
            }
            if (isOwn) {
                visit(checker.getTypeOfSymbol(property), `${path}.${property.name}`, next);
            }
        }
    }
}

/** Gives the old props to the new components, and lets TypeScript say what does not fit. */
function findRefusedUses(program: ts.Program, oldIndex: string, newIndex: string): string[] {
    const newNames = new Set(listExports(program, newIndex).filter(isValue).map(({ name }) => name));
    const names = listExports(program, oldIndex)
        .filter(isValue)
        .map(({ name }) => name)
        .filter((name) => newNames.has(name));

    const lines = names.map((name) => {
        const isComponent = /^[A-Z]/.test(name);

        // What a component returns only goes to React, but an app uses the result of a helper
        const oldType = isComponent
            ? `(...args: Parameters<typeof Old.${name}>) => unknown`
            : `typeof Old.${name}`;
        return `export const ${name}: ${oldType} = New.${name};`;
    });
    const text = [
        `import * as Old from ${JSON.stringify(oldIndex)};`,
        `import * as New from ${JSON.stringify(newIndex)};`,
        ...lines,
    ].join("\n");

    // This file is only in memory
    const file = join(dirname(oldIndex), "old-uses.ts");
    const options = { ...OPTIONS, allowImportingTsExtensions: true };
    const host = ts.createCompilerHost(options);
    const { getSourceFile, fileExists } = host;
    host.fileExists = (name) => name === file || fileExists(name);
    host.getSourceFile = (name, ...rest) =>
        name === file ? ts.createSourceFile(name, text, ts.ScriptTarget.ES2022) : getSourceFile(name, ...rest);

    const uses = ts.createProgram([file], options, host);
    const source = uses.getSourceFile(file);

    return uses.getSemanticDiagnostics(source).map(({ start = 0, messageText }) => {
        const line = ts.getLineAndCharacterOfPosition(source!, start).line;
        const name = names[line - 2] ?? "index.ts";
        return `${name} does not take what it took before:\n${ts.flattenDiagnosticMessageText(messageText, "\n")}`;
    });
}

function listExports(program: ts.Program, index: string): ts.Symbol[] {
    const checker = program.getTypeChecker();
    const file = program.getSourceFile(index);
    const module = file && checker.getSymbolAtLocation(file);

    if (!module) {
        throw new Error(`${index} is missing or exports nothing`);
    }
    return checker.getExportsOfModule(module).map((symbol) =>
        symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol,
    );
}

function isValue(symbol: ts.Symbol): boolean {
    return (symbol.flags & ts.SymbolFlags.Value) !== 0;
}

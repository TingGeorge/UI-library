// Run with: bun compat/compare.check.ts
import { join } from "node:path";
import { $ } from "bun";
import { findBreaks, findRemovedVariables } from "./compare";

const OLD = `
    type Row = { id: string; note?: string };
    type ListProps = {
        rows: Row[];
        size?: "small" | "large";
        label?: string;
        onChange?: (value: string) => void;
    };
    export function List(props: ListProps): string { return String(props); }
    export function Pick<Id extends string>(props: { ids: Id[]; onPick: (id: Id) => void }) { return props; }
    export function findRow(rows: Row[]): Row { return rows[0]; }
    export type Words = { open: string };
`;

/** What changes in the old version, and the start of what the check has to say. */
const CASES: [change: string, from: string, to: string, expected: string | undefined][] = [
    ["nothing", "", "", undefined],
    ["new optional prop", "label?: string;", "label?: string; hint?: string;", undefined],
    ["new choice", `"large"`, `"large" | "huge"`, undefined],
    ["new word", "open: string", "open: string; close: string", undefined],
    ["component returns nothing at times", "ListProps): string", "ListProps): string | null", undefined],
    ["removed component", "function Pick<", "function Choose<", "Pick is gone"],
    ["removed type", "type Words", "type Texts", "Words is gone"],
    ["removed word", "open: string", "close: string", "Words.open is gone"],
    ["renamed optional prop", "label?:", "title?:", "List.label is gone"],
    ["removed optional name in a row", "note?: string", "", "List.rows.note is gone"],
    ["removed choice", `"small" | "large"`, `"small"`, "List does not take"],
    ["prop that is now required", "label?:", "label:", "List does not take"],
    ["callback that gives more", "(value: string)", "(value: string | null)", "List does not take"],
    ["generic callback", "(id: Id) =>", "(id: number) =>", "Pick does not take"],
    ["helper with another result", "): Row {", "): Row | undefined {", "findRow does not take"],
];

const folder = join(import.meta.dir, "../dist/compat-check");

for (const [change, from, to, expected] of CASES) {
    await Bun.write(join(folder, "old/index.ts"), OLD);
    await Bun.write(join(folder, "new/index.ts"), OLD.replace(from, to));

    const breaks = findBreaks({ oldSource: join(folder, "old"), newSource: join(folder, "new") });
    const isRight = expected ? breaks.some((text) => text.startsWith(expected)) : breaks.length === 0;

    if (!isRight) {
        throw new Error(`Wrong answer for "${change}": ${JSON.stringify(breaks)}`);
    }
}
await $`rm -rf ${folder}`;

const removedVariables = findRemovedVariables("--ui-ink: red; --ui-line: red;", "--ui-ink: var(--ui-line);");

if (removedVariables.join() !== "--ui-line is gone") {
    throw new Error(`Wrong variables: ${removedVariables.join()}`);
}
console.log(`${CASES.length + 1} comparisons are right`);

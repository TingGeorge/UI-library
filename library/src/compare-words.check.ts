// Run with: bun src/compare-words.check.ts
import { compareWords, type Piece } from "./compare-words";

const CASES = [
    ["so they just stop.", "so they stop."],
    ["finished there first listing", "finished their first listing"],
    ["", "new text"],
    ["same words", "same words"],
    ["completely different", "nothing alike here"],
];

function join(pieces: Piece[]): string {
    return pieces.map(({ text }) => text).join("");
}

for (const [before, after] of CASES) {
    const compared = compareWords(before, after);
    const isComplete = join(compared.before) === before && join(compared.after) === after;
    const hasMarks = [...compared.before, ...compared.after].some(({ isChanged }) => isChanged);

    if (!isComplete || hasMarks !== (before !== after)) {
        throw new Error(`Wrong comparison of "${before}" and "${after}": ${JSON.stringify(compared)}`);
    }
}
console.log(`${CASES.length} comparisons are right`);

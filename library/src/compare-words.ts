export type Piece = {
    text: string;
    isChanged: boolean;
};

type Pair = {
    before?: string;
    after?: string;
};

/** Compares word by word. The pieces of each side put together give its text back. */
export function compareWords(before: string, after: string): { before: Piece[]; after: Piece[] } {
    const pairs = joinShortMatches(matchWords(splitWords(before), splitWords(after)));
    return {
        before: collect(pairs, "before"),
        after: collect(pairs, "after"),
    };
}

function splitWords(text: string): string[] {
    return text.match(/\S+\s*/g) ?? [];
}

// ponytail: words × words, fine for paragraphs. Use Myers' algorithm for whole documents
function matchWords(before: string[], after: string[]): Pair[] {
    const lengths = Array.from({ length: before.length + 1 }, () => new Array<number>(after.length + 1).fill(0));
    for (let i = before.length - 1; i >= 0; i--) {
        for (let j = after.length - 1; j >= 0; j--) {
            lengths[i][j] = isSame(before[i], after[j])
                ? lengths[i + 1][j + 1] + 1
                : Math.max(lengths[i + 1][j], lengths[i][j + 1]);
        }
    }

    const pairs: Pair[] = [];
    let i = 0;
    let j = 0;
    while (i < before.length || j < after.length) {
        if (i < before.length && j < after.length && isSame(before[i], after[j])) {
            pairs.push({ before: before[i], after: after[j] });
            i++;
            j++;
        } else if (j >= after.length || (i < before.length && lengths[i + 1][j] >= lengths[i][j + 1])) {
            pairs.push({ before: before[i] });
            i++;
        } else {
            pairs.push({ after: after[j] });
            j++;
        }
    }
    return pairs;
}

/** One kept word between two changes reads like noise, so it joins them. */
function joinShortMatches(pairs: Pair[]): Pair[] {
    return pairs.flatMap((pair, index) => {
        const isAlone = isKept(pair) && isChange(pairs[index - 1]) && isChange(pairs[index + 1]);
        return isAlone ? [{ before: pair.before }, { after: pair.after }] : [pair];
    });
}

function collect(pairs: Pair[], side: "before" | "after"): Piece[] {
    const pieces: Piece[] = [];
    for (const pair of pairs) {
        const text = pair[side];
        if (text === undefined) {
            continue;
        }

        const isChanged = !isKept(pair);
        const last = pieces.at(-1);
        if (last?.isChanged === isChanged) {
            last.text += text;
        } else {
            pieces.push({ text, isChanged });
        }
    }
    return pieces;
}

function isKept(pair: Pair): boolean {
    return pair.before !== undefined && pair.after !== undefined;
}

function isChange(pair: Pair | undefined): boolean {
    return pair !== undefined && !isKept(pair);
}

function isSame(a: string, b: string): boolean {
    return a.trim() === b.trim();
}

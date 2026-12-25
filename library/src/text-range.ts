/** Part of a range, counted in characters, so it does not matter which words are bold. */
export function sliceRange(range: Range, start: number, end: number): Range {
    const slice = document.createRange();
    const [startNode, startOffset] = findPosition(range, start, true);
    const [endNode, endOffset] = findPosition(range, end, false);
    slice.setStart(startNode, startOffset);
    slice.setEnd(endNode, endOffset);
    return slice;
}

/** From the start of the first range to the end of the last one. */
export function joinRanges(ranges: Range[]): Range {
    const joined = ranges[0].cloneRange();
    const last = ranges[ranges.length - 1];
    joined.setEnd(last.endContainer, last.endOffset);
    return joined;
}

type Highlighted = "selected" | "removed" | "source";

/** Marks text without changing the page around it. The result takes the mark away again. */
export function highlightText(kind: Highlighted, ranges: Range[]): () => void {
    const name = `ui-text-${kind}`;
    CSS.highlights.set(name, new Highlight(...ranges));
    return () => {
        CSS.highlights.delete(name);
    };
}

/** A position between two pieces of text is in the next one at the start, in the previous one at the end. */
function findPosition(range: Range, offset: number, isStart: boolean): [Node, number] {
    let rest = offset;
    let end: [Node, number] = [range.endContainer, range.endOffset];

    for (const text of listTexts(range)) {
        const from = text === range.startContainer ? range.startOffset : 0;
        const to = text === range.endContainer ? range.endOffset : text.length;
        const length = to - from;
        if (rest < length || (!isStart && rest === length)) {
            return [text, from + rest];
        }
        rest -= length;
        end = [text, to];
    }
    return end;
}

function listTexts(range: Range): Text[] {
    const root = range.commonAncestorContainer;
    if (root instanceof Text) {
        return [root];
    }

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const texts: Text[] = [];
    while (walker.nextNode()) {
        if (range.intersectsNode(walker.currentNode)) {
            texts.push(walker.currentNode as Text);
        }
    }
    return texts;
}

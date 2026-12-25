import { sliceRange } from "../../src";

const BLOCKS = "p, h2, li, div";

export function listBlocks(root: Element): Element[] {
    return Array.from(root.querySelectorAll(BLOCKS)).filter((block) => !block.querySelector(BLOCKS));
}

/** The whole sentences the selection touches, one range for each paragraph. */
export function listSentences(root: Element, selection: Range): Range[] {
    const ranges = listBlocks(root).map((block) => readSentences(block, selection));
    return ranges.filter((range) => range !== undefined);
}

export function findText(root: Element, text: string): Range | undefined {
    const block = listBlocks(root).find((item) => item.textContent.includes(text));
    if (!block) {
        return undefined;
    }

    const start = block.textContent.indexOf(text);
    return sliceRange(rangeOf(block), start, start + text.length);
}

function readSentences(block: Element, selection: Range): Range | undefined {
    if (!selection.intersectsNode(block)) {
        return undefined;
    }

    const part = rangeOf(block);
    const before = rangeOf(block);
    if (selection.compareBoundaryPoints(Range.START_TO_START, part) > 0) {
        part.setStart(selection.startContainer, selection.startOffset);
    }
    if (selection.compareBoundaryPoints(Range.END_TO_END, part) < 0) {
        part.setEnd(selection.endContainer, selection.endOffset);
    }
    before.setEnd(part.startContainer, part.startOffset);

    const selected = part.toString();
    const from = before.toString().length + selected.length - selected.trimStart().length;
    const to = from + selected.trim().length;
    if (from === to) {
        return undefined;
    }

    const segments = new Intl.Segmenter("en", { granularity: "sentence" }).segment(block.textContent);
    const touched = Array.from(segments).filter(
        ({ index, segment }) => index < to && index + segment.length > from,
    );
    const start = touched[0].index;
    const text = touched
        .map(({ segment }) => segment)
        .join("")
        .trimEnd();
    return sliceRange(rangeOf(block), start, start + text.length);
}

function rangeOf(block: Element): Range {
    const range = document.createRange();
    range.selectNodeContents(block);
    return range;
}

import { type ComponentProps, useMemo } from "react";
import { compareWords, type Piece } from "./compare-words";

type ChangedTextProps = ComponentProps<"p"> & {
    before: string;
    after: string;
    /** "after" marks the new words, "before" puts a line through the ones that go. */
    side?: "before" | "after";
};

/** One side of a comparison, word by word. Show one of them, or both next to each other. */
export function ChangedText({ before, after, side = "after", className = "", ...props }: ChangedTextProps) {
    const pieces = useMemo(() => compareWords(before, after)[side], [before, after, side]);

    return (
        <p className={`ui-changed ${className}`} {...props}>
            {pieces.map((piece, index) => (
                <Words key={index} side={side} {...piece} />
            ))}
        </p>
    );
}

/** The space after the last word is not part of the mark. */
function Words({ text, isChanged, side }: Piece & { side: "before" | "after" }) {
    if (!isChanged) {
        return text;
    }

    const words = text.trimEnd();
    const Mark = side === "before" ? "del" : "ins";
    return (
        <>
            <Mark>{words}</Mark>
            {text.slice(words.length)}
        </>
    );
}

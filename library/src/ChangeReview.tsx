import { useEffect, useMemo, useRef } from "react";
import { Button } from "./Button";
import { ChangedText } from "./ChangedText";
import { compareWords, type Piece } from "./compare-words";
import { RequestField } from "./RequestField";
import { TextPopup } from "./TextPopup";
import { highlightText, sliceRange } from "./text-range";
import { WorkingText } from "./WorkingText";
import { useWords } from "./words";

type ChangeReviewProps = {
    /** What was asked for. */
    title: string;
    /** The text as it is now, one range for each paragraph. Keep it from changing meanwhile. */
    ranges: Range[];
    /** The new text for each range. Leave it out while it is being written. */
    results?: string[];
    /** Adds the field to ask for something else, based on the same text. */
    onSend?: (request: string) => void;
    onReplace: () => void;
    onClose: () => void;
};

/**
 * Before and after, one above the other. The text itself stays as it is: words that go get a line
 * through them, and new words are marked in the card. Its parent needs `position: relative`.
 * For another arrangement put `ChangedText` and `TextPopup` together yourself.
 */
export function ChangeReview({ title, ranges, results, onSend, onReplace, onClose }: ChangeReviewProps) {
    const words = useWords();
    const mainButton = useRef<HTMLButtonElement>(null);
    const isReady = results !== undefined;
    const changes = useMemo(
        () => results?.map((after, index) => compareWords(ranges[index].toString(), after)) ?? [],
        [ranges, results],
    );
    const hasChanges = changes.some(({ before, after }) => [...before, ...after].some(({ isChanged }) => isChanged));

    useEffect(() => highlightText("selected", ranges), [ranges]);

    useEffect(() => {
        const removed = changes.flatMap(({ before }, index) => listChanged(ranges[index], before));
        return highlightText("removed", removed);
    }, [ranges, changes]);

    // Before the text is ready the main button stops it, after that it replaces the text
    useEffect(() => {
        mainButton.current?.focus({ preventScroll: true });
    }, [isReady]);

    return (
        <TextPopup
            ranges={ranges}
            place="below"
            className="ui-review"
            role="dialog"
            aria-label={title}
            onEscape={onClose}
        >
            <div className="ui-review-text" role="status">
                <small>{title}</small>
                {!isReady && <WorkingText>{words.writing}</WorkingText>}
                {isReady && !hasChanges && <p>{words.nothingToChange}</p>}
                {hasChanges &&
                    ranges.map((range, index) => (
                        <ChangedText key={index} before={range.toString()} after={results?.[index] ?? ""} />
                    ))}
            </div>
            <div className="ui-review-actions">
                {isReady && onSend && (
                    <RequestField key={title} placeholder={words.changeFurther} onSend={onSend} />
                )}
                {!hasChanges && (
                    <Button ref={mainButton} variant="outlined" onClick={onClose}>
                        {isReady ? words.close : words.stop}
                    </Button>
                )}
                {hasChanges && (
                    <>
                        <Button onClick={onClose}>{words.discard}</Button>
                        <Button ref={mainButton} variant="primary" onClick={onReplace}>
                            {words.replace}
                        </Button>
                    </>
                )}
            </div>
        </TextPopup>
    );
}

function listChanged(range: Range, pieces: Piece[]): Range[] {
    const ranges: Range[] = [];
    let start = 0;
    for (const { text, isChanged } of pieces) {
        if (isChanged) {
            ranges.push(sliceRange(range, start, start + text.trimEnd().length));
        }
        start += text.length;
    }
    return ranges;
}

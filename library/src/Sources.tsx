import type { ComponentProps, ReactNode } from "react";
import { Icon } from "./Icon";
import { useWords } from "./words";

/** Keeps the mark on the line of the word before it. */
const FIXED_SPACE = "\u00a0";

type CiteMarkProps = Omit<ComponentProps<"button">, "children" | "title"> & {
    number: number;
    /** Where it comes from. Only read out loud, because the mark shows just the number. */
    title: string;
    isOpen?: boolean;
    onOpen: () => void;
};

/** Goes into the text, right after what it proves. */
export function CiteMark({
    number,
    title,
    isOpen = false,
    onOpen,
    className = "",
    ...props
}: CiteMarkProps) {
    const words = useWords();

    return (
        <span className="ui-cite-box">
            {FIXED_SPACE}
            <button
                type="button"
                className={`ui-cite ${className}`}
                aria-label={words.source(number, title)}
                aria-pressed={isOpen}
                onClick={onOpen}
                {...props}
            >
                {number}
            </button>
        </span>
    );
}

type SourceListProps = {
    /** In the order of the numbers in the text. */
    sources: {
        title: ReactNode;
        /** The exact words it is based on. */
        text?: ReactNode;
    }[];
    openIndex?: number;
    /** One line that says how many there are, and opens on a click. For when there are many. */
    isFolded?: boolean;
    onOpen: (index: number) => void;
};

/** Below the text. The app opens the source and marks the words with `highlightText("source", …)`. */
export function SourceList({ sources, openIndex, isFolded = false, onOpen }: SourceListProps) {
    const words = useWords();
    const list = (
        <ol className="ui-sources" aria-label={words.sources}>
            {sources.map(({ title, text }, index) => (
                <li key={index}>
                    <button type="button" aria-pressed={index === openIndex} onClick={() => onOpen(index)}>
                        <span className="ui-source-number">{index + 1}</span>
                        <span>
                            {title}
                            {text && <small>{text}</small>}
                        </span>
                    </button>
                </li>
            ))}
        </ol>
    );

    if (!isFolded) {
        return list;
    }
    return (
        <details className="ui-sources-fold">
            <summary>
                {words.sourceCount(sources.length)}
                <Icon name="down" />
            </summary>
            {list}
        </details>
    );
}

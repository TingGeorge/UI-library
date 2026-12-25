import { useEffect, useRef, useState } from "react";
import {
    Button,
    ChangeReview,
    CiteMark,
    Quote,
    RewriteMenu,
    SelectionTools,
    SourceList,
    WorkingText,
} from "../src";
import { Icon } from "./icons";
import { Example } from "./pages";

const BEFORE = "The main reason is basically that writing the description feels like homework.";
const AFTER = "The main reason is simple: writing the description feels like homework.";
const WRITING_MS = 1100;

const SOURCES = [
    { title: "Interview with Jonas", text: "The empty description box was the moment he closed the app." },
    { title: "Interview with Mei", text: "She rewrites the description four or five times." },
];

export function WritingPage() {
    const [openedIndex, setOpenedIndex] = useState<number>();
    const [hasQuote, setHasQuote] = useState(true);

    return (
        <>
            <Example
                title="Select text and edit with AI"
                note="Select some words below, then press Edit with AI. Nothing changes until you press Replace."
            >
                <Rewriting />
            </Example>
            <Example
                title="Sources"
                note="Each number follows the sentence it supports. A click opens the source."
            >
                <div className="cards">
                    <p>
                        Mostly because of the description. Jonas closed the app at the empty box
                        <CiteMark
                            number={1}
                            title={SOURCES[0].title}
                            isOpen={openedIndex === 0}
                            onOpen={() => setOpenedIndex(0)}
                        />
                        , and Mei keeps rewriting hers
                        <CiteMark
                            number={2}
                            title={SOURCES[1].title}
                            isOpen={openedIndex === 1}
                            onOpen={() => setOpenedIndex(1)}
                        />
                        .
                    </p>
                    <SourceList sources={SOURCES} openIndex={openedIndex} onOpen={setOpenedIndex} />
                </div>
            </Example>
            <Example
                title="Quote"
                note="Goes above the message box and shows which passage a question is about. Long text ends with “…”."
            >
                <div className="cards">
                    {hasQuote && <Quote text={BEFORE} onRemove={() => setHasQuote(false)} />}
                    {!hasQuote && (
                        <Button variant="outlined" onClick={() => setHasQuote(true)}>
                            Quote again
                        </Button>
                    )}
                </div>
            </Example>
            <Example title="Working" note="Light moves across the words. Say exactly what is happening.">
                <WorkingText>Reading your notes…</WorkingText>
            </Example>
        </>
    );
}

function Rewriting() {
    const [text, setText] = useState(BEFORE);
    const [selected, setSelected] = useState<Range>();
    const [edited, setEdited] = useState<Range[]>();
    const [request, setRequest] = useState<string>();
    const [results, setResults] = useState<string[]>();
    const textRef = useRef<HTMLParagraphElement>(null);

    useEffect(() => {
        function follow() {
            const selection = getSelection();
            const range = selection?.rangeCount ? selection.getRangeAt(0) : undefined;
            const isHere = range && !range.collapsed && textRef.current?.contains(range.commonAncestorContainer);
            setSelected(isHere ? range.cloneRange() : undefined);
        }

        document.addEventListener("selectionchange", follow);
        return () => document.removeEventListener("selectionchange", follow);
    }, []);

    useEffect(() => {
        if (!request) {
            return;
        }

        const timer = setTimeout(() => setResults([AFTER]), WRITING_MS);
        return () => clearTimeout(timer);
    }, [request]);

    function edit() {
        if (textRef.current) {
            const range = document.createRange();
            range.selectNodeContents(textRef.current);
            getSelection()?.removeAllRanges();
            setEdited([range]);
        }
    }

    function ask(next: string) {
        setResults(undefined);
        setRequest(next);
    }

    function close() {
        setEdited(undefined);
        setRequest(undefined);
        setResults(undefined);
    }

    function replace() {
        setText(AFTER);
        close();
    }

    return (
        <div className="writing">
            <p ref={textRef}>{text}</p>
            {text === AFTER && (
                <Button variant="outlined" onClick={() => setText(BEFORE)}>
                    Start over
                </Button>
            )}
            {selected && (
                <SelectionTools range={selected}>
                    <Button icon={<Icon name="spark" />} onClick={edit}>
                        Edit with AI
                    </Button>
                    <hr />
                    <Button icon={<b>B</b>} aria-label="Bold" />
                </SelectionTools>
            )}
            {edited && !request && (
                <RewriteMenu
                    ranges={edited}
                    options={["Improve writing", "Make it shorter"]}
                    onSend={ask}
                    onClose={close}
                />
            )}
            {edited && request && (
                <ChangeReview
                    title={request}
                    ranges={edited}
                    results={results}
                    onSend={ask}
                    onReplace={replace}
                    onClose={close}
                />
            )}
        </div>
    );
}

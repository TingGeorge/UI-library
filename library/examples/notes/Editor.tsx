import {
    type ClipboardEvent,
    type KeyboardEvent,
    type ReactNode,
    useEffect,
    useEffectEvent,
    useRef,
    useState,
} from "react";
import { flushSync } from "react-dom";
import { Icon } from "../../showcase/icons";
import { Button, ChangeReview, highlightText, RewriteMenu, SelectionTools } from "../../src";
import type { Source } from "./answer";
import { EMPTY_NOTE, type Note } from "./data";
import { findText, listSentences } from "./passage";
import { CHANGES, rewrite, understand } from "./rewrite";

const WRITING_MS = 1100;
const OPTIONS = CHANGES.map(({ label }) => label);

const FORMATS: { name: "bold" | "italic" | "heading"; label: string; letter: ReactNode }[] = [
    { name: "bold", label: "Bold", letter: <b>B</b> },
    { name: "italic", label: "Italic", letter: <i>I</i> },
    { name: "heading", label: "Heading", letter: <span>H</span> },
];

type Selected = {
    range: Range;
    bold: boolean;
    italic: boolean;
    heading: boolean;
};

type Edit = {
    ranges: Range[];
    /** Undefined until the person says what to change. */
    request?: string;
    /** One text for each range. */
    results?: string[];
};

type EditorProps = {
    note: Note;
    /** A sentence to show, for example the source of an answer. */
    cited: Source | undefined;
    onCitedClear: () => void;
    onCitedMissing: () => void;
    onChange: (changes: Partial<Note>) => void;
    onAsk: (quote: string) => void;
};

/** Give it the note's id as key: the browser owns the text from then on. */
export function Editor({ note, cited, onCitedClear, onCitedMissing, onChange, onAsk }: EditorProps) {
    const [startHtml] = useState(note.html);
    const [selected, setSelected] = useState<Selected>();
    const [edit, setEdit] = useState<Edit>();
    const editorRef = useRef<HTMLDivElement>(null);
    const isPointerDown = useRef(false);
    const reportMissing = useEffectEvent(onCitedMissing);
    const isEmpty = !note.html.replace(/<[^>]+>/g, "").trim();
    const isWriting = edit?.request !== undefined && edit.results === undefined;

    function readSelection(): Range | undefined {
        const selection = getSelection();
        if (!selection?.rangeCount || !selection.toString().trim()) {
            return undefined;
        }

        const range = selection.getRangeAt(0);
        return editorRef.current?.contains(range.commonAncestorContainer) ? range : undefined;
    }

    const showTools = useEffectEvent(() => {
        const range = readSelection();
        if (edit || isPointerDown.current || !range) {
            setSelected(undefined);
            return;
        }

        setSelected({
            range: range.cloneRange(),
            bold: document.queryCommandState("bold"),
            italic: document.queryCommandState("italic"),
            heading: document.queryCommandValue("formatBlock") === "h2",
        });
    });

    const finishWriting = useEffectEvent(() => {
        if (edit?.request) {
            const change = understand(edit.request);
            setEdit({ ...edit, results: edit.ranges.map((range) => rewrite(range.toString(), change)) });
        }
    });

    useEffect(() => {
        function press() {
            isPointerDown.current = true;
        }

        function release() {
            isPointerDown.current = false;
            showTools();
        }

        function follow() {
            showTools();
        }

        document.execCommand("defaultParagraphSeparator", false, "p");
        document.addEventListener("selectionchange", follow);
        window.addEventListener("pointerdown", press, true);
        window.addEventListener("pointerup", release);
        window.addEventListener("pointercancel", release);
        return () => {
            document.removeEventListener("selectionchange", follow);
            window.removeEventListener("pointerdown", press, true);
            window.removeEventListener("pointerup", release);
            window.removeEventListener("pointercancel", release);
        };
    }, []);

    useEffect(() => {
        if (!isWriting) {
            return;
        }

        const timer = setTimeout(() => finishWriting(), WRITING_MS);
        return () => clearTimeout(timer);
    }, [isWriting]);

    useEffect(() => {
        if (!cited || !editorRef.current) {
            return;
        }

        const range = findText(editorRef.current, cited.text);
        if (!range) {
            reportMissing();
            return;
        }

        range.startContainer.parentElement?.scrollIntoView({ block: "center" });
        return highlightText("source", [range]);
    }, [cited]);

    function save() {
        const editor = editorRef.current;
        if (!editor) {
            return;
        }

        // Deleting everything also deletes the last paragraph
        if (!editor.firstElementChild) {
            editor.innerHTML = EMPTY_NOTE;
            getSelection()?.collapse(editor.firstElementChild, 0);
        }
        onChange({ html: editor.innerHTML });
    }

    function applyFormat(name: (typeof FORMATS)[number]["name"]) {
        if (name === "heading") {
            document.execCommand("formatBlock", false, selected?.heading ? "p" : "h2");
        } else {
            document.execCommand(name);
        }
        showTools();
    }

    function openChangeMenu() {
        const range = readSelection();
        if (!range || !editorRef.current) {
            return;
        }

        setSelected(undefined);
        setEdit({ ranges: listSentences(editorRef.current, range) });
    }

    function ask() {
        const quote = readSelection()?.toString().trim();
        if (quote) {
            getSelection()?.removeAllRanges();
            onAsk(quote);
        }
    }

    function closeEdit() {
        if (!edit) {
            return;
        }

        // The text can only be focused again once it is editable
        flushSync(() => setEdit(undefined));
        editorRef.current?.focus({ preventScroll: true });
        const last = edit.ranges[edit.ranges.length - 1];
        getSelection()?.collapse(last.endContainer, last.endOffset);
    }

    function replace() {
        if (!edit?.results) {
            return;
        }

        const { ranges, results } = edit;
        closeEdit();

        // From the end, so the ranges before it stay right. This way undo works too
        for (let index = ranges.length - 1; index >= 0; index--) {
            if (results[index] !== ranges[index].toString()) {
                getSelection()?.removeAllRanges();
                getSelection()?.addRange(ranges[index]);
                document.execCommand("insertText", false, results[index]);
            }
        }
    }

    function pasteText(event: ClipboardEvent) {
        event.preventDefault();
        document.execCommand("insertText", false, event.clipboardData.getData("text/plain"));
    }

    function goToText(event: KeyboardEvent) {
        if (event.key === "Enter" && !event.nativeEvent.isComposing) {
            event.preventDefault();
            editorRef.current?.focus();
        }
    }

    return (
        <div className="sheet">
            <textarea
                className="note-title"
                rows={1}
                aria-label="Title"
                placeholder="Untitled"
                autoFocus={isEmpty && !note.title}
                value={note.title}
                onChange={(event) => onChange({ title: event.target.value })}
                onKeyDown={goToText}
            />
            <div
                ref={editorRef}
                className="note-text"
                role="textbox"
                aria-label="Note"
                aria-multiline="true"
                data-empty={isEmpty}
                contentEditable={!edit}
                suppressContentEditableWarning
                dangerouslySetInnerHTML={{ __html: startHtml }}
                onInput={save}
                onPaste={pasteText}
                onDrop={(event) => event.preventDefault()}
                onPointerDown={onCitedClear}
            />
            {selected && (
                <SelectionTools range={selected.range}>
                    <Button icon={<Icon name="spark" />} onClick={openChangeMenu}>
                        Edit with AI
                    </Button>
                    <Button icon={<Icon name="chat" />} onClick={ask}>
                        Ask
                    </Button>
                    <hr />
                    {FORMATS.map(({ name, label, letter }) => (
                        <Button
                            key={name}
                            icon={letter}
                            aria-label={label}
                            aria-pressed={selected[name]}
                            tooltip={label}
                            onClick={() => applyFormat(name)}
                        />
                    ))}
                </SelectionTools>
            )}
            {edit && !edit.request && (
                <RewriteMenu
                    ranges={edit.ranges}
                    options={OPTIONS}
                    onSend={(request) => setEdit({ ranges: edit.ranges, request })}
                    onClose={closeEdit}
                />
            )}
            {edit?.request && (
                <ChangeReview
                    title={edit.request}
                    ranges={edit.ranges}
                    results={edit.results}
                    onSend={(request) => setEdit({ ranges: edit.ranges, request })}
                    onReplace={replace}
                    onClose={closeEdit}
                />
            )}
        </div>
    );
}

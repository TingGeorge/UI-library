import { useEffect, useEffectEvent, useState } from "react";
import { Icon } from "../../showcase/icons";
import {
    AppShell,
    Button,
    SearchField,
    Section,
    SidebarItem,
    SidePanel,
    Text,
    Toast,
    ToastRegion,
    useMediaQuery,
} from "../../src";
import { AskComposer, AskLog, type Message } from "./AskPanel";
import { answer, readText, type Source } from "./answer";
import { EMPTY_NOTE, FOLDERS, type Note, SAMPLE_NOTES } from "./data";
import { Editor } from "./Editor";

const READING_MS = 1200;
const NO_ROOM_FOR_PANEL = "(max-width: 1000px)";

export function NotesPage() {
    const [notes, setNotes] = useState(SAMPLE_NOTES);
    const [openedId, setOpenedId] = useState(1);
    const [query, setQuery] = useState("");
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [isAskOpen, setIsAskOpen] = useState(() => !matchMedia(NO_ROOM_FOR_PANEL).matches);
    const [messages, setMessages] = useState<Message[]>([]);
    const [draft, setDraft] = useState("");
    const [quote, setQuote] = useState<string>();
    const [cited, setCited] = useState<Source>();
    const [missedCount, setMissedCount] = useState(0);
    const opensDialog = useMediaQuery(NO_ROOM_FOR_PANEL);
    const [wasDialog, setWasDialog] = useState(opensDialog);

    // A panel that was open must not jump over the page when the window gets narrow
    if (opensDialog !== wasDialog) {
        setWasDialog(opensDialog);
        setIsAskOpen(!opensDialog);
    }

    const note = notes.find(({ id }) => id === openedId) ?? notes[0];
    const found = notes.filter((item) => matches(item, query));
    const lastMessage = messages.at(-1);
    const isReading = lastMessage !== undefined && !lastMessage.answer;

    const finishReading = useEffectEvent(() => {
        setMessages(
            messages.map((message) =>
                message.answer
                    ? message
                    : { ...message, answer: answer(message.question, message.quote, notes) },
            ),
        );
    });

    useEffect(() => {
        if (!isReading) {
            return;
        }

        const timer = setTimeout(() => finishReading(), READING_MS);
        return () => clearTimeout(timer);
    }, [isReading]);

    function open(id: number) {
        setOpenedId(id);
        setCited(undefined);
        if (matchMedia("(max-width: 800px)").matches) {
            setSidebarOpen(false);
        }
    }

    function create() {
        const id = Math.max(...notes.map((item) => item.id)) + 1;
        const created = { id, folder: "Personal", title: "", html: EMPTY_NOTE, edited: new Date() };
        setNotes([created, ...notes]);
        setQuery("");
        open(id);
    }

    function update(changes: Partial<Note>) {
        setNotes((current) =>
            current.map((item) => (item.id === openedId ? { ...item, ...changes, edited: new Date() } : item)),
        );
    }

    function askAbout(text: string) {
        setQuote(text);
        setIsAskOpen(true);
    }

    function send(question: string) {
        if (isReading) {
            return;
        }

        setMessages([...messages, { question, quote }]);
        setDraft("");
        setQuote(undefined);
    }

    function openSource(source: Source) {
        open(source.noteId);
        // A new object each time, so a second click scrolls there again
        setCited({ ...source });
        if (opensDialog) {
            setIsAskOpen(false);
        }
    }

    function startOver() {
        setMessages([]);
        setCited(undefined);
    }

    return (
        <AppShell
            isSidebarOpen={sidebarOpen}
            onSidebarOpenChange={setSidebarOpen}
            windowControls={
                <div className="lights" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                </div>
            }
            sidebar={
                <>
                    <SidebarItem icon={<Icon name="compose" />} onClick={create}>
                        New note
                    </SidebarItem>
                    <SearchField value={query} onChange={setQuery} aria-label="Search notes" />
                    {found.length === 0 && <Text kind="note" className="nothing">No notes found</Text>}
                    {FOLDERS.map((folder) => {
                        const items = found.filter((item) => item.folder === folder);
                        return (
                            items.length > 0 && (
                                <Section key={folder} title={folder}>
                                    {items.map((item) => (
                                        <SidebarItem
                                            key={item.id}
                                            icon={<Icon name="file" />}
                                            isSelected={item.id === openedId}
                                            onClick={() => open(item.id)}
                                        >
                                            {item.title || "Untitled"}
                                        </SidebarItem>
                                    ))}
                                </Section>
                            )
                        );
                    })}
                </>
            }
            header={
                <>
                    <Text as="h1" kind="heading" isTruncated>
                        {note.folder}
                    </Text>
                    <Text as="span" kind="small" className="edited">
                        Edited {describeTime(note.edited)}
                    </Text>
                    <Button
                        icon={<Icon name="chat" />}
                        aria-expanded={isAskOpen}
                        onClick={() => setIsAskOpen(!isAskOpen)}
                    >
                        Ask
                    </Button>
                </>
            }
        >
            <div className="notes">
                <div key={note.id} className="note-page">
                    <Editor
                        note={note}
                        cited={cited?.noteId === note.id ? cited : undefined}
                        onCitedClear={() => setCited(undefined)}
                        onCitedMissing={() => setMissedCount((count) => count + 1)}
                        onChange={update}
                        onAsk={askAbout}
                    />
                </div>
                <SidePanel
                    title="Ask your notes"
                    actions={
                        messages.length > 0 && (
                            <Button
                                icon={<Icon name="compose" />}
                                aria-label="New conversation"
                                tooltip="New conversation"
                                onClick={startOver}
                            />
                        )
                    }
                    isOpen={isAskOpen}
                    onClose={() => setIsAskOpen(false)}
                    isOverlay={opensDialog}
                    footer={
                        <AskComposer
                            draft={draft}
                            onDraftChange={setDraft}
                            quote={quote}
                            onQuoteRemove={() => setQuote(undefined)}
                            onSend={send}
                        />
                    }
                >
                    <AskLog
                        messages={messages}
                        notes={notes}
                        hasSuggestions={!quote}
                        onSend={send}
                        cited={cited}
                        onCite={openSource}
                    />
                </SidePanel>
            </div>

            <ToastRegion>
                {missedCount > 0 && (
                    <Toast
                        key={missedCount}
                        message="This sentence is no longer in the note"
                        onClose={() => setMissedCount(0)}
                    />
                )}
            </ToastRegion>
        </AppShell>
    );
}

function matches(note: Note, query: string): boolean {
    const wanted = query.trim().toLowerCase();
    return `${note.title} ${readText(note).join(" ")}`.toLowerCase().includes(wanted);
}

function describeTime(date: Date): string {
    const isToday = date.toDateString() === new Date().toDateString();
    return isToday
        ? date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false })
        : date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

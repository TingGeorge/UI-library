import { useEffect, useEffectEvent, useState } from "react";
import { Icon } from "../../showcase/icons";
import {
    AppShell,
    Button,
    Composer,
    Dot,
    EmptyState,
    ItemList,
    ItemRow,
    SearchField,
    Section,
    SidebarItem,
    SidePanel,
    SourceList,
    SummaryCard,
    Text,
    Toast,
    ToastRegion,
    WorkingText,
    useMediaQuery,
} from "../../src";
import { COLLECTIONS, createItem, type Item, KINDS, SAMPLE_ITEMS } from "./data";
import { describeSource, ItemDetails, nameOf } from "./parts";
import { Suggestion } from "./Suggestion";

const READING_MS = 650;
const SUMMARY_MS = 1300;
const FEWEST_FOR_SUMMARY = 2;
const NO_ROOM_FOR_PANEL = "(max-width: 1000px)";

type Notice = {
    id: number;
    message: string;
    /** The items as they were, to put back. */
    before: Item[];
};

export function ShelfPage() {
    const [items, setItems] = useState(SAMPLE_ITEMS);
    // "inbox", "all" or the id of a collection
    const [view, setView] = useState("inbox");
    const [query, setQuery] = useState("");
    const [draft, setDraft] = useState("");
    const [picked, setPicked] = useState<Record<number, string>>({});
    const [isOrganizing, setIsOrganizing] = useState(false);
    const [batchSize, setBatchSize] = useState(0);
    const [summarized, setSummarized] = useState(() => groupFiled(SAMPLE_ITEMS));
    const [writing, setWriting] = useState<string>();
    const [openedId, setOpenedId] = useState<number>();
    const [notice, setNotice] = useState<Notice>();
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const opensDialog = useMediaQuery(NO_ROOM_FOR_PANEL);

    const inbox = items.filter(({ stage }) => stage !== "filed");
    const unread = inbox.filter(({ stage }) => stage === "new");
    const suggested = inbox.filter(({ stage }) => stage === "suggested");
    const clear = suggested.filter(({ options }) => options.length === 1);
    const readingId = isOrganizing ? unread[0]?.id : undefined;
    const opened = items.find(({ id }) => id === openedId);
    const filed = groupFiled(items);
    const collections = COLLECTIONS.filter(({ id, isIdea }) => !isIdea || filed[id]);
    const choices = COLLECTIONS.map(({ id, name, color, isIdea }) => ({
        id,
        name: isIdea && !filed[id] ? `New: ${name}` : name,
        color,
    }));

    const finishReading = useEffectEvent(() => {
        setItems(items.map((item) => (item.id === readingId ? { ...item, stage: "suggested" } : item)));
        if (unread.length === 1) {
            setIsOrganizing(false);
        }
    });

    useEffect(() => {
        if (readingId === undefined) {
            return;
        }

        const timer = setTimeout(() => finishReading(), READING_MS);
        return () => clearTimeout(timer);
    }, [readingId]);

    const finishSummary = useEffectEvent(() => {
        if (writing) {
            setSummarized({ ...summarized, [writing]: filed[writing] ?? [] });
            setWriting(undefined);
        }
    });

    useEffect(() => {
        if (!writing) {
            return;
        }

        const timer = setTimeout(() => finishSummary(), SUMMARY_MS);
        return () => clearTimeout(timer);
    }, [writing]);

    function open(next: string) {
        setView(next);
        setQuery("");
        setOpenedId(undefined);
        if (matchMedia("(max-width: 800px)").matches) {
            setSidebarOpen(false);
        }
    }

    function organize() {
        setBatchSize(unread.length);
        setIsOrganizing(true);
    }

    function add() {
        const id = Math.max(...items.map((item) => item.id)) + 1;
        setItems([createItem(id, draft.trim()), ...items]);
        setBatchSize(batchSize + 1);
        setDraft("");
    }

    function change(targets: Item[], changes: (item: Item) => Partial<Item>, message: string) {
        const ids = targets.map(({ id }) => id);
        setItems(items.map((item) => (ids.includes(item.id) ? { ...item, ...changes(item) } : item)));
        setNotice({ id: (notice?.id ?? 0) + 1, message, before: targets });
    }

    function file(item: Item, collection: string) {
        change([item], () => ({ stage: "filed", collection }), `Moved to ${nameOf(collection)}`);
    }

    function keep(item: Item) {
        change([item], () => ({ stage: "kept" }), "Stays in the inbox");
    }

    function acceptAll() {
        const message = clear.length === 1 ? "Moved 1 item" : `Moved ${clear.length} items`;
        change(clear, ({ id, options }) => ({ stage: "filed", collection: picked[id] ?? options[0] }), message);
    }

    function undo() {
        if (notice) {
            setItems(items.map((item) => notice.before.find(({ id }) => id === item.id) ?? item));
            setNotice(undefined);
        }
    }

    function toggle(id: number) {
        setOpenedId(id === openedId ? undefined : id);
    }

    function describeInbox(): string {
        const questions = suggested.length - clear.length;
        const parts = [
            unread.length > 0 && `${unread.length} to sort`,
            clear.length > 0 && (clear.length === 1 ? "1 suggestion" : `${clear.length} suggestions`),
            questions > 0 && (questions === 1 ? "1 needs you" : `${questions} need you`),
        ];
        return parts.filter(Boolean).join(", ") || "Nothing left to sort";
    }

    function describeInboxItem(item: Item): string {
        if (item.stage === "new") {
            return `${KINDS[item.kind].name}, ${item.origin}`;
        }
        return item.options.length === 0 ? "Not sure where this belongs" : item.summary;
    }

    const shown = view === "inbox" ? inbox : items.filter(({ stage, collection }) => {
        return stage === "filed" && (view === "all" || collection === view);
    });
    const found = shown.filter((item) => matches(item, query));
    const inView = filed[view] ?? [];
    const inSummary = items.filter(({ id }) => inView.includes(id) && summarized[view]?.includes(id));
    const newCount = inView.length - inSummary.length;
    const hasSummary = inSummary.length > 0 || inView.length >= FEWEST_FOR_SUMMARY;
    const newItems = newCount === 1 ? "the new item" : "the new items";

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
                    <SidebarItem
                        icon={<Icon name="inbox" />}
                        count={inbox.length > 0 ? inbox.length : undefined}
                        isSelected={view === "inbox"}
                        onClick={() => open("inbox")}
                    >
                        Inbox
                    </SidebarItem>
                    <SidebarItem icon={<Icon name="layers" />} isSelected={view === "all"} onClick={() => open("all")}>
                        Everything
                    </SidebarItem>
                    <Section title="Collections">
                        {collections.map(({ id, name, color }) => (
                            <SidebarItem
                                key={id}
                                icon={<Dot color={color} />}
                                count={filed[id]?.length ?? 0}
                                isSelected={view === id}
                                onClick={() => open(id)}
                            >
                                {name}
                            </SidebarItem>
                        ))}
                    </Section>
                </>
            }
            header={
                <>
                    <Text as="h1" kind="heading">
                        {titleOf(view)}
                    </Text>
                    <div className="header-end">
                        <SearchField value={query} onChange={setQuery} aria-label={`Search ${titleOf(view)}`} />
                    </div>
                </>
            }
        >
            <div className="shelf">
                <div className="shelf-main">
                    <div className="shelf-column">
                        {view === "inbox" && (
                            <>
                                <Composer
                                    value={draft}
                                    onChange={setDraft}
                                    placeholder="Save a link or a thought…"
                                    onSend={add}
                                />
                                {inbox.length > 0 && (
                                    <div className="inbox-bar">
                                        <div role="status">
                                            {isOrganizing ? (
                                                <WorkingText>
                                                    Reading {batchSize - unread.length + 1} of {batchSize}…
                                                </WorkingText>
                                            ) : (
                                                describeInbox()
                                            )}
                                        </div>
                                        {isOrganizing && (
                                            <Button variant="outlined" onClick={() => setIsOrganizing(false)}>
                                                Stop
                                            </Button>
                                        )}
                                        {!isOrganizing && unread.length > 0 && (
                                            <Button
                                                variant={clear.length > 0 ? "outlined" : "primary"}
                                                icon={<Icon name="spark" />}
                                                onClick={organize}
                                            >
                                                Organize
                                            </Button>
                                        )}
                                        {!isOrganizing && clear.length > 0 && (
                                            <Button variant="primary" onClick={acceptAll}>
                                                Accept {clear.length}
                                            </Button>
                                        )}
                                    </div>
                                )}
                            </>
                        )}
                        {hasSummary && !query && (
                            <div className="shelf-summary">
                                <SummaryCard
                                    note={describeSource(inSummary.length, newCount)}
                                    working={writing === view ? `Reading ${newItems}…` : undefined}
                                    onUpdate={newCount > 0 ? () => setWriting(view) : undefined}
                                    updateLabel={inSummary.length > 0 ? "Update" : "Write it"}
                                >
                                    {inSummary.length > 0 && (
                                        <>
                                            <p>{inSummary.map(({ gist }) => `${gist}.`).join(" ")}</p>
                                            <SourceList
                                                sources={inSummary.map(({ title, summary }) => ({
                                                    title,
                                                    text: summary,
                                                }))}
                                                openIndex={inSummary.findIndex(({ id }) => id === openedId)}
                                                isFolded
                                                onOpen={(index) => toggle(inSummary[index].id)}
                                            />
                                        </>
                                    )}
                                </SummaryCard>
                            </div>
                        )}
                        <ItemList>
                            {found.map((item) => (
                                <ItemRow
                                    key={item.id}
                                    name={item.title}
                                    image={item.image}
                                    icon={<Icon name={KINDS[item.kind].icon} />}
                                    color={KINDS[item.kind].color}
                                    note={
                                        item.id === readingId ? (
                                            <WorkingText>Reading…</WorkingText>
                                        ) : (
                                            describeInboxItem(item)
                                        )
                                    }
                                    isOpen={item.id === openedId}
                                    onOpen={() => toggle(item.id)}
                                >
                                    {item.stage !== "new" && item.stage !== "filed" && (
                                        <Suggestion
                                            name={item.title}
                                            choices={choices}
                                            suggested={item.stage === "kept" ? [] : item.options}
                                            value={picked[item.id]}
                                            onChange={(collection) =>
                                                setPicked({ ...picked, [item.id]: collection })
                                            }
                                            onAccept={(collection) => file(item, collection)}
                                            onDismiss={() => keep(item)}
                                            dismissLabel="Keep in inbox"
                                            placeholder="Move to…"
                                        />
                                    )}
                                </ItemRow>
                            ))}
                        </ItemList>
                        {found.length === 0 && query && (
                            <EmptyState icon={<Icon name="search" />} title="Nothing found" note="Try another word." />
                        )}
                        {found.length === 0 && !query && view === "inbox" && (
                            <EmptyState
                                icon={<Icon name="inbox" />}
                                title="The inbox is empty"
                                note="What you save next shows up here."
                            />
                        )}
                        {found.length === 0 && !query && view !== "inbox" && (
                            <EmptyState
                                icon={<Icon name="layers" />}
                                title="Nothing here yet"
                                note="Move something here from the inbox."
                            />
                        )}
                    </div>
                </div>
                <SidePanel
                    title={opened?.title ?? ""}
                    isOpen={opened !== undefined}
                    onClose={() => setOpenedId(undefined)}
                    isOverlay={opensDialog}
                >
                    {opened && (
                        <ItemDetails
                            item={opened}
                            choices={choices}
                            onMove={(collection) => file(opened, collection)}
                        />
                    )}
                </SidePanel>
            </div>

            <ToastRegion>
                {notice && (
                    <Toast
                        key={notice.id}
                        message={notice.message}
                        onAction={undo}
                        onClose={() => setNotice(undefined)}
                    />
                )}
            </ToastRegion>
        </AppShell>
    );
}

function groupFiled(items: Item[]): Record<string, number[]> {
    const groups: Record<string, number[]> = {};
    for (const { id, stage, collection } of items) {
        if (stage === "filed" && collection) {
            groups[collection] = [...(groups[collection] ?? []), id];
        }
    }
    return groups;
}

function titleOf(view: string): string {
    if (view === "inbox") {
        return "Inbox";
    }
    return view === "all" ? "Everything" : nameOf(view);
}

function matches({ title, summary, tags }: Item, query: string): boolean {
    const wanted = query.trim().toLowerCase();
    return `${title} ${summary} ${tags.join(" ")}`.toLowerCase().includes(wanted);
}

import { useEffect, useState } from "react";
import coast from "../examples/files/images/coast.jpg";
import {
    Avatar,
    Button,
    Composer,
    Fold,
    FullView,
    Icon,
    ItemList,
    ItemRow,
    Message,
    Page,
    Pane,
    Panes,
    Progress,
    Prose,
    SearchField,
    Stack,
    StatusMark,
    Text,
    useMediaQuery,
} from "../src";
import { Example } from "./pages";

const MESSAGES = [
    { id: "ida", name: "Ida Moreau", note: "The second version is attached.", time: "07:40", isNew: true },
    { id: "tomas", name: "Tomas Reed and everyone from the walk", note: "Can you drive?", time: "08:12", isNew: true },
    { id: "lena", name: "Lena Brandt", note: "March is good.", time: "Mon", isNew: false },
];

const ANSWERS = ["The cabin has six beds.", "The road is open until late November.", "There is no signal after the gate."];

export function ReadingPage() {
    return (
        <>
            <Example title="Long text" note="For articles, notes, mail and AI answers. Write normal HTML tags inside.">
                <Article />
            </Example>
            <Example
                title="A line that opens"
                note="Keeps details folded. It can show a status in front and a short note behind."
            >
                <Stack gap={12} style={{ width: "100%" }}>
                    <Fold title="What the price includes" note="3 things">
                        <Text kind="note">Breakfast, bed linen and firewood.</Text>
                    </Fold>
                    <Fold title="Run the tests" note="17 passed" mark={<StatusMark status="done" />} isOpen>
                        <Text kind="note">Nothing was skipped.</Text>
                    </Fold>
                    <Fold title="Send the report" note="No connection" mark={<StatusMark status="failed" />}>
                        <Text kind="note">Try again when you are back online.</Text>
                    </Fold>
                </Stack>
            </Example>
            <Example
                title="List on the left, content on the right"
                note="Both sides scroll on their own. The message box stays at the bottom."
            >
                <Conversation />
            </Example>
            <Example
                title="One task fills the window"
                note="For practice, cooking or focused reading. The buttons stay in place from step to step."
            >
                <Practice />
            </Example>
        </>
    );
}

function Article() {
    return (
        <Prose style={{ maxWidth: 600 }}>
            <h1>The slow way home</h1>
            <p>
                The last bus leaves the harbour at ten past nine, and I miss it on purpose about once a week. It is
                <b> four kilometres</b> home along the <a href="#coast">coast road</a>.
            </p>
            <h2>What the dark does</h2>
            <p>For the first ten minutes you see nothing. Then the sea turns out to be lighter than the land.</p>
            <ul>
                <li>The bakery starts its oven at a quarter to ten.</li>
                <li>Two of the street lamps hum, a third apart.</li>
            </ul>
            <h3>What to bring</h3>
            <ol>
                <li>A lamp you do not need</li>
                <li>Good shoes</li>
            </ol>
            <blockquote>You do not walk to get somewhere.</blockquote>
            <figure>
                <img src={coast} alt="Sun going down over the coast" />
                <figcaption>The coast road follows the second ridge.</figcaption>
            </figure>
            <p>
                The times come from <code>harbour.json</code>:
            </p>
            <pre>
                <code>{"{\n    \"last\": \"21:10\"\n}"}</code>
            </pre>
        </Prose>
    );
}

const CARDS = [
    { question: "What does a tide need twice a day?", answer: "The pull of the moon, on both sides of the earth." },
    { question: "Why is the second high tide a little lower?", answer: "The moon is not above the equator." },
];

function Practice() {
    const [index, setIndex] = useState(0);
    const [isTurned, setIsTurned] = useState(false);
    const card = CARDS[index % CARDS.length];

    function goOn() {
        if (isTurned) {
            setIndex(index + 1);
        }
        setIsTurned(!isTurned);
    }

    return (
        <FullView
            className="panes-demo"
            title="Tides"
            onClose={() => setIndex(0)}
            actions={<Button variant="outlined">Hint</Button>}
            header={<Progress label="Cards" value={(index % 6) + 1} max={6} text={false} isWide />}
            footer={
                <Stack direction="row" justify="end">
                    <Button variant="primary" onClick={goOn}>
                        {isTurned ? "Next card" : "Show the answer"}
                    </Button>
                </Stack>
            }
            isCentered
        >
            <Stack gap={12}>
                <Text kind="display">{card.question}</Text>
                <Text tone="muted" style={{ visibility: isTurned ? "visible" : "hidden" }}>
                    {card.answer}
                </Text>
            </Stack>
        </FullView>
    );
}

function Conversation() {
    const isNarrow = useMediaQuery("(max-width: 760px)");
    const [openId, setOpenId] = useState(isNarrow ? undefined : "tomas");
    const [search, setSearch] = useState("");
    const [draft, setDraft] = useState("");
    const [lines, setLines] = useState(["The cabin is ours from March 14 to 16."]);
    const found = MESSAGES.filter(({ name }) => name.toLowerCase().includes(search.toLowerCase()));

    useEffect(() => {
        if (lines.length % 2 === 1) {
            return;
        }

        const timer = setTimeout(() => setLines([...lines, ANSWERS[lines.length % ANSWERS.length]]), 700);
        return () => clearTimeout(timer);
    }, [lines]);

    function send() {
        setLines([...lines, draft]);
        setDraft("");
    }

    return (
        <div className="panes-demo">
            <Panes>
                {!(isNarrow && openId) && (
                    <Pane
                        width={isNarrow ? undefined : 260}
                        header={
                            <SearchField aria-label="Search messages" value={search} onChange={setSearch} style={{ width: "100%" }} />
                        }
                    >
                        <div style={{ padding: "0 16px 16px" }}>
                            <ItemList>
                                {found.map(({ id, name, note, time, isNew }) => (
                                    <ItemRow
                                        key={id}
                                        mark={<Avatar name={name} />}
                                        name={name}
                                        note={note}
                                        detail={time}
                                        isNew={isNew}
                                        isOpen={id === openId}
                                        onOpen={() => setOpenId(id)}
                                    />
                                ))}
                            </ItemList>
                        </div>
                    </Pane>
                )}
                {!(isNarrow && !openId) && (
                    <Pane
                        key={openId}
                        header={
                            isNarrow && (
                                <Button
                                    icon={<Icon name="previous" />}
                                    aria-label="Back to the list"
                                    onClick={() => setOpenId(undefined)}
                                />
                            )
                        }
                        isFollowingEnd
                        footer={<Composer value={draft} onChange={setDraft} onSend={send} placeholder="Write a message" />}
                    >
                        <Page width="narrow">
                            <Stack gap={16}>
                                {lines.map((line, index) => (
                                    <Message
                                        key={index}
                                        isOwn={index % 2 === 1}
                                        mark={index % 2 === 0 ? <Avatar name="Tomas Reed" /> : undefined}
                                        name={index === 0 ? "Tomas Reed" : undefined}
                                        detail={index === 0 ? "08:12" : undefined}
                                    >
                                        {line}
                                    </Message>
                                ))}
                            </Stack>
                        </Page>
                    </Pane>
                )}
            </Panes>
        </div>
    );
}

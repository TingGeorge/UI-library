import { Fragment, useEffect, useState } from "react";
import {
    Avatar,
    Button,
    Card,
    CardGrid,
    CiteMark,
    Dot,
    ItemList,
    ItemRow,
    Menu,
    SourceList,
    Stack,
    SummaryCard,
    Switch,
    Tag,
} from "../src";
import { Icon } from "./icons";
import { Example } from "./pages";

const PEOPLE = [
    { name: "Maya Torres", note: "Brings the map" },
    { name: "Lin Chen", note: "Drives from the station" },
];

const CHOICES = [
    { id: "selling", name: "Selling online", color: "#e49950" },
    { id: "hiking", name: "Hiking", color: "#42a28d" },
    { id: "interface", name: "Interface ideas", color: "#9672cf" },
];

const NOTES = [
    {
        title: "Qixing ridge",
        text: "Be off the top before one o'clock.",
        gist: "Start early, because the ridge is in the fog after one o'clock",
    },
    {
        title: "The way up",
        text: "Stone steps for the first hour.",
        gist: "The first hour is all stone steps",
    },
    {
        title: "Packing light",
        text: "A short list that stays under four kilos.",
        gist: "A day pack can stay under four kilos",
    },
];

const WRITING_MS = 1300;

export function OrganizePage() {
    return (
        <>
            <Example title="Item list" note="An icon and text on the left. Anything, or nothing, on the right.">
                <Items />
            </Example>
            <Example
                title="Item list with your own marks"
                note="Put an avatar, a number or your own drawing in front, without the gray square."
            >
                <div className="cards">
                    <ItemList>
                        {PEOPLE.map(({ name, note }) => (
                            <ItemRow key={name} mark={<Avatar name={name} />} name={name} note={note} />
                        ))}
                    </ItemList>
                </div>
            </Example>
            <Example
                title="Item list you can reorder"
                note="Drag the handle on the right, or focus it and use the up and down keys."
            >
                <OwnOrder />
            </Example>
            <Example
                title="Item list to check off"
                note="Done items are crossed out. For choosing things, the row turns gray instead."
            >
                <TickedRows />
            </Example>
            <Example
                title="Card that opens on click"
                note="The buttons inside still do their own job. The open card gets a stronger frame."
            >
                <OpenCards />
            </Example>
            <Example
                title="Summary without sources"
                note="The cleanest version. It changes when someone presses Update."
            >
                <Summary />
            </Example>
            <Example
                title="Summary with folded sources"
                note="For many sources. They take one line until you want to check them."
            >
                <FoldedSources />
            </Example>
            <Example
                title="Summary with sources in the text"
                note="Only when every sentence has to be checked. Keep it short so it stays readable."
            >
                <CitedSentences />
            </Example>
            <Example title="Category dots" note="In front of a name, as wide as an icon in the sidebar.">
                {CHOICES.map(({ id, name, color }) => (
                    <Button key={id} variant="outlined" icon={<Dot color={color} />}>
                        {name}
                    </Button>
                ))}
            </Example>
        </>
    );
}

function OwnOrder() {
    const [stops, setStops] = useState(["The harbour", "The second ridge, with a view of both valleys", "The hut", "Home"]);

    function move(from: number, to: number) {
        setStops(stops.toSpliced(from, 1).toSpliced(to, 0, stops[from]));
    }

    return (
        <div className="cards">
            <ItemList onMove={move}>
                {stops.map((stop) => (
                    <ItemRow key={stop} icon={<Icon name="map" />} color="#696b71" name={stop} />
                ))}
            </ItemList>
        </div>
    );
}

const GROCERIES = [
    { name: "Leeks", amount: "3" },
    { name: "Potatoes", amount: "500 g" },
    { name: "Butter", amount: "30 g" },
];

function TickedRows() {
    const [boughtNames, setBoughtNames] = useState(["Potatoes"]);
    const [chosenNames, setChosenNames] = useState(["Lin Chen"]);

    return (
        <div className="cards">
            <ItemList>
                {GROCERIES.map(({ name, amount }) => (
                    <ItemRow
                        key={name}
                        name={name}
                        detail={amount}
                        isChecked={boughtNames.includes(name)}
                        onCheckedChange={(isChecked) => setBoughtNames(change(boughtNames, name, isChecked))}
                    />
                ))}
            </ItemList>
            <ItemList>
                {PEOPLE.map(({ name, note }) => (
                    <ItemRow
                        key={name}
                        mark={<Avatar name={name} />}
                        name={name}
                        note={note}
                        checkedLook="selected"
                        isChecked={chosenNames.includes(name)}
                        onCheckedChange={(isChecked) => setChosenNames(change(chosenNames, name, isChecked))}
                    />
                ))}
            </ItemList>
        </div>
    );
}

function change(names: string[], name: string, isIn: boolean): string[] {
    return isIn ? [...names, name] : names.filter((other) => other !== name);
}

function OpenCards() {
    const [openName, setOpenName] = useState<string>();
    const [starred, setStarred] = useState(false);

    return (
        <CardGrid className="cards">
            {CHOICES.slice(0, 2).map(({ name, color }) => (
                <Card
                    key={name}
                    title={name}
                    isOpen={name === openName}
                    onOpen={() => setOpenName(name === openName ? undefined : name)}
                >
                    <Stack direction="row" gap={8} justify="space-between">
                        <Tag color={color}>Topic</Tag>
                        <Button
                            icon={<Icon name="star" />}
                            aria-label="Star"
                            tooltip="Star"
                            aria-pressed={starred}
                            onClick={() => setStarred(!starred)}
                        />
                    </Stack>
                </Card>
            ))}
        </CardGrid>
    );
}

function Items() {
    const [openedName, setOpenedName] = useState<string>();
    const [isSynced, setIsSynced] = useState(true);
    const items = [
        {
            name: "Packing light for a one-day hike",
            note: "A short list that stays under four kilos.",
            action: <Button variant="outlined">Save</Button>,
        },
        {
            name: "A pricing page that explains itself",
            note: "Shows the average price nearby.",
            action: (
                <>
                    <Tag color="#e49950">Selling online</Tag>
                    <Menu
                        aria-label="More"
                        items={[{ label: "Delete", icon: <Icon name="trash" />, variant: "danger", onClick: () => {} }]}
                    />
                </>
            ),
        },
        {
            name: "Photos from the ridge",
            note: isSynced ? "Synced to this device" : "Only online",
            action: (
                <Switch
                    aria-label="Sync photos"
                    checked={isSynced}
                    onChange={setIsSynced}
                />
            ),
        },
        { name: "Shipping a chair", note: "Nothing on the right is fine too." },
    ];

    return (
        <div className="cards">
            <ItemList>
                {items.map(({ name, note, action }) => (
                    <ItemRow
                        key={name}
                        name={name}
                        note={note}
                        icon={<Icon name="file" />}
                        color="#696b71"
                        isOpen={name === openedName}
                        onOpen={() => setOpenedName(name === openedName ? undefined : name)}
                    >
                        {action}
                    </ItemRow>
                ))}
            </ItemList>
        </div>
    );
}

function Summary() {
    const [isWriting, setIsWriting] = useState(false);
    const [count, setCount] = useState(2);
    const isOld = count < NOTES.length;

    useEffect(() => {
        if (!isWriting) {
            return;
        }

        const timer = setTimeout(() => {
            setCount(NOTES.length);
            setIsWriting(false);
        }, WRITING_MS);
        return () => clearTimeout(timer);
    }, [isWriting]);

    return (
        <div className="cards">
            <SummaryCard
                note={isOld ? "1 new item since" : "From 3 items"}
                working={isWriting ? "Reading the new item…" : undefined}
                onUpdate={isOld ? () => setIsWriting(true) : undefined}
            >
                <p>{joinGists(count)}</p>
            </SummaryCard>
        </div>
    );
}

function FoldedSources() {
    const [openedIndex, setOpenedIndex] = useState<number>();

    return (
        <div className="cards">
            <SummaryCard note="Updated just now">
                <p>{joinGists(NOTES.length)}</p>
                <SourceList sources={NOTES} openIndex={openedIndex} isFolded onOpen={setOpenedIndex} />
            </SummaryCard>
        </div>
    );
}

function CitedSentences() {
    const [openedIndex, setOpenedIndex] = useState<number>();

    return (
        <div className="cards">
            <SummaryCard note="Updated just now">
                <p>
                    {NOTES.map(({ title, gist }, index) => (
                        <Fragment key={title}>
                            {gist}
                            <CiteMark
                                number={index + 1}
                                title={title}
                                isOpen={index === openedIndex}
                                onOpen={() => setOpenedIndex(index)}
                            />
                            {". "}
                        </Fragment>
                    ))}
                </p>
            </SummaryCard>
        </div>
    );
}

function joinGists(count: number): string {
    return NOTES.slice(0, count).map(({ gist }) => `${gist}.`).join(" ");
}

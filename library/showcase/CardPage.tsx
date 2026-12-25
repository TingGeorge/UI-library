import { useState } from "react";
import { LISTINGS } from "../examples/market/data";
import {
    Button,
    CardGrid,
    Checkbox,
    type Filter,
    Filters,
    PhotoCard,
    SegmentedControl,
    Slider,
    Stack,
    Tag,
    Text,
} from "../src";
import { Icon } from "./icons";
import { Example } from "./pages";

const RECIPES = [
    { id: "kettle", name: "Ginger tea for cold days", note: "10 min" },
    { id: "vase", name: "Olive branch bread", note: "2 h" },
    { id: "tent", name: "One pan camping dinner", note: "25 min" },
];

const KINDS = ["Invoice", "Contract", "Photo", "Note"];
const LONGEST = 90;

export function CardPage() {
    const [savedId, setSavedId] = useState<string>();

    return (
        <>
            <Example
                title="Photo cards"
                note="A photo can carry a tag and a button. The width decides the number of columns, with at least two."
            >
                <CardGrid className="wide">
                    {LISTINGS.slice(1, 4).map(({ id, title, price, distance, photos, isReserved }) => (
                        <PhotoCard
                            key={id}
                            image={photos[0].image}
                            name={title}
                            value={`$${price}`}
                            note={`${distance} km`}
                            badge={isReserved && <Tag color="#e49950">Reserved</Tag>}
                            actions={
                                <Button
                                    icon={<Icon name="heart" />}
                                    aria-label={`Save ${title}`}
                                    aria-pressed={id === savedId}
                                    onClick={() => setSavedId(id === savedId ? undefined : id)}
                                />
                            }
                            onOpen={() => {}}
                        />
                    ))}
                </CardGrid>
            </Example>
            <Example
                title="Photo cards with only a name and a note"
                note="Numbers, tags and buttons are optional, for example for recipes."
            >
                <CardGrid className="wide">
                    {RECIPES.map(({ id, name, note }) => (
                        <PhotoCard key={id} image={findImage(id)} name={name} note={note} onOpen={() => {}} />
                    ))}
                </CardGrid>
            </Example>
            <Example
                title="Filters"
                note="One set of filters fits in three places. The app decides what to filter; here it is files."
            >
                <FileFilters />
            </Example>
        </>
    );
}

function FileFilters() {
    const [place, setPlace] = useState<"top" | "side" | "button">("top");
    const [kinds, setKinds] = useState(["Invoice"]);
    const [days, setDays] = useState(LONGEST);

    function toggleKind(kind: string, isChosen: boolean) {
        const others = kinds.filter((other) => other !== kind);
        setKinds(isChosen ? [...others, kind] : others);
    }

    const filters: Filter[] = [
        {
            name: "Kind",
            value: kinds.join(", "),
            onClear: () => setKinds([]),
            content: (
                <Stack gap={4}>
                    {KINDS.map((kind) => (
                        <Checkbox
                            key={kind}
                            checked={kinds.includes(kind)}
                            onChange={(isChecked) => toggleKind(kind, isChecked)}
                        >
                            {kind}
                        </Checkbox>
                    ))}
                </Stack>
            ),
        },
        {
            name: "Changed",
            value: days < LONGEST ? `Last ${days} days` : undefined,
            onClear: () => setDays(LONGEST),
            content: (
                <Stack gap={4}>
                    <Text kind="note">{days < LONGEST ? `Last ${days} days` : "Any time"}</Text>
                    <Slider aria-label="Changed" min={1} max={LONGEST} value={days} onChange={setDays} />
                </Stack>
            ),
        },
    ];

    return (
        <Stack className="wide" gap={24}>
            <SegmentedControl
                className="fixed"
                aria-label="Place"
                options={[
                    { value: "top", label: "On top" },
                    { value: "side", label: "At the side" },
                    { value: "button", label: "One button" },
                ]}
                value={place}
                onChange={setPlace}
            />
            <Filters
                className={place === "side" ? "filters-side" : ""}
                filters={filters}
                place={place}
                onClearAll={() => {
                    setKinds([]);
                    setDays(LONGEST);
                }}
            />
        </Stack>
    );
}

function findImage(id: string): string {
    const listing = LISTINGS.find((item) => item.id === id);
    if (!listing) {
        throw new Error(`No listing with the id ${id}`);
    }
    return listing.photos[0].image;
}

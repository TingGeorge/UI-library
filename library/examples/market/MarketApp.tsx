import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { Icon } from "../../showcase/icons";
import { usePlace } from "../../showcase/usePlace";
import {
    AppShell,
    Breadcrumbs,
    Button,
    CardGrid,
    EmptyState,
    Filters,
    Page,
    PhotoCard,
    SearchField,
    Section,
    Select,
    SidebarItem,
    Stack,
    Tag,
    Text,
    Toast,
    ToastRegion,
    useMediaQuery,
} from "../../src";
import { type Listing, LISTINGS, type Review, SELLERS } from "./data";
import { type FilterChoices, findListings, NO_FILTERS, type Order, ORDERS } from "./filters";
import { ItemPage } from "./ItemPage";
import { listFilters } from "./listFilters";

const SEARCHES: { name: string; choices: FilterChoices }[] = [
    { name: "Chairs and tables", choices: { ...NO_FILTERS, categories: ["Furniture"] } },
    { name: "Home, under $40", choices: { ...NO_FILTERS, categories: ["Home"], prices: [0, 40] } },
    { name: "Close by", choices: { ...NO_FILTERS, distance: 3 } },
];

type MarketAppProps = {
    /** "side" keeps all filters in view, "top" leaves more room for the cards. */
    filterPlace: "side" | "top";
};

export function MarketApp({ filterPlace }: MarketAppProps) {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [choices, setChoices] = useState(NO_FILTERS);
    const [query, setQuery] = useState("");
    const [order, setOrder] = useState<Order>("newest");
    const [savedIds, setSavedIds] = useState(["lamp", "tent"]);
    const [addedReviews, setAddedReviews] = useState<Record<string, Review[]>>({});
    const [message, setMessage] = useState<string>();
    const isNarrow = useMediaQuery("(max-width: 900px)");
    const isCovering = useMediaQuery("(max-width: 800px)");
    const place = usePlace();

    const item = LISTINGS.find(({ id }) => id === place);
    const isSavedPage = place === "saved";
    const isBrowsing = !item && !isSavedPage;
    const found = findListings(LISTINGS, choices, query, order);
    const savedItems = LISTINGS.filter(({ id }) => savedIds.includes(id));

    function open(id: string) {
        location.hash = id;
        if (isCovering) {
            setSidebarOpen(false);
        }
    }

    function save(id: string, isSaved: boolean) {
        const others = savedIds.filter((other) => other !== id);
        setSavedIds(isSaved ? [...others, id] : others);
    }

    function search(next: FilterChoices) {
        setChoices(next);
        setQuery("");
        open("");
    }

    function showCards(listings: Listing[]) {
        return (
            <CardGrid>
                {listings.map((listing) => (
                    <PhotoCard
                        key={listing.id}
                        image={listing.photos[0].image}
                        name={listing.title}
                        value={`$${listing.price}`}
                        note={`${listing.distance} km`}
                        badge={listing.isReserved && <Tag color="#e49950">Reserved</Tag>}
                        actions={
                            <Button
                                icon={<Icon name="heart" />}
                                aria-label={`Save ${listing.title}`}
                                aria-pressed={savedIds.includes(listing.id)}
                                onClick={() => save(listing.id, !savedIds.includes(listing.id))}
                            />
                        }
                        onOpen={() => open(listing.id)}
                    />
                ))}
            </CardGrid>
        );
    }

    function showItem(shown: Listing) {
        const seller = SELLERS.find(({ id }) => id === shown.sellerId) ?? SELLERS[0];
        const added = addedReviews[seller.id] ?? [];
        const others = LISTINGS.filter(({ id, sellerId }) => sellerId === seller.id && id !== shown.id);

        return (
            <ItemPage
                item={shown}
                seller={{ ...seller, reviews: [...added, ...seller.reviews] }}
                isSaved={savedIds.includes(shown.id)}
                onSavedChange={(isSaved) => save(shown.id, isSaved)}
                onAddReview={(review) => {
                    setAddedReviews({ ...addedReviews, [seller.id]: [review, ...added] });
                    setMessage("Review posted");
                }}
                onSent={() => setMessage(`Message sent to ${seller.name}`)}
            >
                {showCards(others)}
            </ItemPage>
        );
    }

    const shownPlace = isNarrow && filterPlace === "side" ? "button" : filterPlace;
    const filterFields = (
        <Filters
            className="filters"
            filters={listFilters(choices, setChoices)}
            onClearAll={() => setChoices(NO_FILTERS)}
            place={shownPlace}
            doneLabel={`Show ${found.length} ${found.length === 1 ? "item" : "items"}`}
        />
    );
    const countNote = (
        <Text kind="note" role="status">
            {found.length} {found.length === 1 ? "item" : "items"}
        </Text>
    );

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
                    <SidebarItem icon={<Icon name="search" />} isSelected={isBrowsing} onClick={() => open("")}>
                        Browse
                    </SidebarItem>
                    <SidebarItem icon={<Icon name="heart" />} isSelected={isSavedPage} onClick={() => open("saved")}>
                        Saved
                    </SidebarItem>
                    <Section title="Saved searches">
                        {SEARCHES.map((saved) => (
                            <SidebarItem key={saved.name} onClick={() => search(saved.choices)}>
                                {saved.name}
                            </SidebarItem>
                        ))}
                    </Section>
                </>
            }
            header={
                item ? (
                    <Breadcrumbs
                        path={[
                            { id: "", name: "Browse" },
                            { id: item.id, name: item.title },
                        ]}
                        onOpen={open}
                    />
                ) : (
                    <>
                        <Text as="h1" kind="heading">
                            {isSavedPage ? "Saved" : "Browse"}
                        </Text>
                        {isBrowsing && (
                            <SearchField
                                className="header-end"
                                aria-label="Search listings"
                                value={query}
                                onChange={setQuery}
                            />
                        )}
                    </>
                )
            }
        >
            {item && <Scroller key={item.id}>{showItem(item)}</Scroller>}
            {isSavedPage && (
                <Scroller key="saved" place="saved">
                    <Page className="browse">
                        {savedItems.length > 0 && showCards(savedItems)}
                        {savedItems.length === 0 && (
                            <EmptyState
                                icon={<Icon name="heart" />}
                                title="Nothing saved"
                                note="Press the heart on something you like."
                            >
                                <Button variant="outlined" onClick={() => open("")}>
                                    Browse
                                </Button>
                            </EmptyState>
                        )}
                    </Page>
                </Scroller>
            )}
            {isBrowsing && (
                <Scroller key="browse" place="browse">
                    <Page className="browse" data-filters={shownPlace}>
                        {shownPlace === "side" && filterFields}
                        <Stack gap={16}>
                            <Stack direction="row" gap={8} justify="space-between" isWrapping>
                                {shownPlace !== "side" && filterFields}
                                {shownPlace === "side" && countNote}
                                <Stack direction="row" gap={12}>
                                    {shownPlace !== "side" && countNote}
                                    <Select
                                        aria-label="Order"
                                        value={order}
                                        onChange={(value) => setOrder(value as Order)}
                                    >
                                        {Object.entries(ORDERS).map(([value, name]) => (
                                            <option key={value} value={value}>
                                                {name}
                                            </option>
                                        ))}
                                    </Select>
                                </Stack>
                            </Stack>
                            {found.length > 0 && showCards(found)}
                            {found.length === 0 && (
                                <EmptyState
                                    icon={<Icon name="search" />}
                                    title="Nothing here"
                                    note="Try a wider price or a longer distance."
                                >
                                    <Button variant="outlined" onClick={() => search(NO_FILTERS)}>
                                        Show everything
                                    </Button>
                                </EmptyState>
                            )}
                        </Stack>
                    </Page>
                </Scroller>
            )}

            <ToastRegion>
                {message && <Toast key={message} message={message} onClose={() => setMessage(undefined)} />}
            </ToastRegion>
        </AppShell>
    );
}

const scrolledTo = new Map<string, number>();

type ScrollerProps = {
    /** Comes back to where it was. Without it the page starts at the top. */
    place?: string;
    children: ReactNode;
};

function Scroller({ place, children }: ScrollerProps) {
    const boxRef = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        if (place && boxRef.current) {
            boxRef.current.scrollTop = scrolledTo.get(place) ?? 0;
        }
    }, [place]);

    return (
        <div
            ref={boxRef}
            className="scroller"
            onScroll={(event) => place && scrolledTo.set(place, event.currentTarget.scrollTop)}
        >
            {children}
        </div>
    );
}

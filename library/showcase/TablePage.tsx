import { useState } from "react";
import coast from "../examples/files/images/coast.jpg";
import { Breadcrumbs, Button, SelectionBar, Table } from "../src";
import { Icon } from "./icons";
import { Example } from "./pages";

type Key = "name" | "place" | "distance";

const COLUMNS: { key: Key; label: string; width?: number }[] = [
    { key: "name", label: "Trip" },
    { key: "place", label: "Place", width: 130 },
    { key: "distance", label: "Distance", width: 100 },
];

const TRIPS = [
    { id: 1, name: "East coast cliffs", place: "Hualien", distance: 12.4, image: coast },
    { id: 2, name: "Old city walk", place: "Tainan", distance: 5.8 },
    { id: 3, name: "Two days on the high ridge with a night at the lake hut", place: "Nantou", distance: 31.2 },
    { id: 4, name: "River bike path", place: "Taipei", distance: 18 },
];

const PATH = ["All trips", "Taiwan", "East coast"];

export function TablePage() {
    const [trips, setTrips] = useState(TRIPS);
    const [sort, setSort] = useState<{ key: Key; isDescending: boolean }>({ key: "name", isDescending: false });
    const [selected, setSelected] = useState<number[]>([]);
    const [openedId, setOpenedId] = useState<number>();
    const [depth, setDepth] = useState(PATH.length);

    const sorted = trips.toSorted((a, b) => {
        const order = sort.key === "distance" ? a.distance - b.distance : a[sort.key].localeCompare(b[sort.key]);
        return sort.isDescending ? -order : order;
    });

    function removeSelected() {
        setTrips(trips.filter(({ id }) => !selected.includes(id)));
        setSelected([]);
    }

    return (
        <>
            <Example
                title="Breadcrumbs"
                note="The last part is where you are, and the others take you back."
            >
                <Breadcrumbs
                    path={PATH.slice(0, depth).map((name, index) => ({ id: index + 1, name }))}
                    onOpen={setDepth}
                />
                {depth < PATH.length && (
                    <Button variant="outlined" onClick={() => setDepth(PATH.length)}>
                        Bring back
                    </Button>
                )}
            </Example>
            <Example
                title="Table and selection bar"
                note="Click a heading to sort and a row to open it. Selected rows bring up actions below."
            >
                <Table
                    columns={COLUMNS}
                    rows={sorted.map(({ id, name, place, distance, image }) => ({
                        id,
                        name,
                        image,
                        icon: <Icon name="flag" />,
                        color: "#42a28d",
                        note: `${place} · ${distance} km`,
                        cells: { place, distance: `${distance} km` },
                    }))}
                    sort={sort}
                    onSortChange={setSort}
                    selectedIds={selected}
                    onSelectedIdsChange={setSelected}
                    openId={openedId}
                    onOpen={(id) => setOpenedId(id === openedId ? undefined : id)}
                />
                {trips.length < TRIPS.length && (
                    <Button variant="outlined" onClick={() => setTrips(TRIPS)}>
                        Bring back
                    </Button>
                )}
            </Example>
            {selected.length > 0 && (
                <SelectionBar count={selected.length} onClear={() => setSelected([])}>
                    <Button icon={<Icon name="trash" />} onClick={removeSelected}>
                        Delete
                    </Button>
                </SelectionBar>
            )}
        </>
    );
}

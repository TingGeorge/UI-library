import { useState } from "react";
import coast from "../examples/files/images/coast.jpg";
import { Button, Card, ChangedText, ItemList, ItemRow, Progress, Switch, Table, Tag } from "../src";
import { Icon } from "./icons";
import { Example } from "./pages";

const SPLITS = [
    { id: 1, name: "Trailhead to the hut", distance: "4.2 km", time: "1:50" },
    { id: 2, name: "Hut to the ridge", distance: "2.6 km", time: "1:35" },
    { id: 3, name: "Back down", distance: "5.6 km", time: "2:05" },
];

export function BuildPage() {
    const [isOffline, setIsOffline] = useState(true);
    const [hasOffers, setHasOffers] = useState(false);
    const [isSaved, setIsSaved] = useState(false);

    return (
        <>
            <Example
                title="Hiking"
                note="A card with a table inside. This table is only for reading."
            >
                <div className="cards">
                    <Card title="Qixing ridge" icon={<Icon name="layers" />} note="12.4 km, 5 h 30 min">
                        <Table
                            columns={[
                                { key: "name", label: "Part" },
                                { key: "distance", label: "Distance", width: 90 },
                                { key: "time", label: "Time", width: 70 },
                            ]}
                            rows={SPLITS.map(({ id, name, distance, time }) => ({
                                id,
                                name,
                                note: `${distance}, ${time}`,
                                cells: { distance, time },
                            }))}
                        />
                    </Card>
                </div>
            </Example>
            <Example title="Second-hand market" note="The same card with a list, tags and buttons.">
                <div className="cards">
                    <Card title="Near you" note="2 km around" actions={<Button>Change</Button>}>
                        <ItemList>
                            <ItemRow name="Oak chair" note="$45, picked up in Da'an" image={coast}>
                                <Tag color="#42a28d">Like new</Tag>
                                <Button variant="outlined" onClick={() => setIsSaved(!isSaved)}>
                                    {isSaved ? "Saved" : "Save"}
                                </Button>
                            </ItemRow>
                            <ItemRow name="Reading lamp" note="$12, can be shipped" />
                        </ItemList>
                    </Card>
                </div>
            </Example>
            <Example title="Settings" note="The same card with progress and switches.">
                <div className="cards">
                    <Card title="Storage">
                        <Progress label="Used, in GB" value={12} max={20} />
                        <ItemList>
                            <ItemRow name="Keep maps offline" note="Uses about 2 GB">
                                <Switch
                                    aria-label="Keep maps offline"
                                    checked={isOffline}
                                    onChange={setIsOffline}
                                />
                            </ItemRow>
                            <ItemRow name="Tell me about new offers">
                                <Switch
                                    aria-label="Tell me about new offers"
                                    checked={hasOffers}
                                    onChange={setHasOffers}
                                />
                            </ItemRow>
                        </ItemList>
                    </Card>
                </div>
            </Example>
            <Example
                title="Text comparison"
                note="Marks the words that changed. Works anywhere, not only with AI edits."
            >
                <div className="cards">
                    <Card title="Description" note="Changed by Lin">
                        <ChangedText
                            before="A chair in good condition, pick up only."
                            after="An oak chair in very good condition, pick up or shipping."
                        />
                    </Card>
                </div>
            </Example>
        </>
    );
}

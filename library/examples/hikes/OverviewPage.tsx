import { useState } from "react";
import {
    BarChart,
    Button,
    ItemList,
    ItemRow,
    Page,
    Section,
    SegmentedControl,
    Stack,
    Stat,
    Stats,
    Text,
} from "../../src";
import { formatDay, formatDuration, HIKES, LAST_YEAR } from "./data";
import { RouteMark } from "./RouteMark";

type Measure = "kilometers" | "climb";

const MONTHS = Array.from({ length: 12 }, (_, month) => {
    const date = new Date(2026, month);
    return {
        id: String(month),
        name: date.toLocaleDateString("en-US", { month: "long" }),
        label: date.toLocaleDateString("en-US", { month: "short" }),
        hikes: HIKES.filter((hike) => hike.date.getMonth() === month),
    };
});

const TOTAL = {
    kilometers: HIKES.reduce((sum, { kilometers }) => sum + kilometers, 0),
    climb: HIKES.reduce((sum, { climb }) => sum + climb, 0),
    minutes: HIKES.reduce((sum, { minutes }) => sum + minutes, 0),
};

export function OverviewPage({ onOpen }: { onOpen: (id: string) => void }) {
    const [measure, setMeasure] = useState<Measure>("kilometers");
    const [monthId, setMonthId] = useState<string>();

    const month = MONTHS.find(({ id }) => id === monthId);
    const bars = MONTHS.map(({ id, name, label, hikes }) => ({
        id,
        name,
        label,
        value: hikes.reduce((sum, hike) => sum + hike[measure], 0),
    }));

    return (
        <Page width="wide">
            <Stack gap={36}>
                <Stats>
                    <Stat
                        name="Distance"
                        value={formatKilometers(TOTAL.kilometers)}
                        note={`${formatKilometers(TOTAL.kilometers - LAST_YEAR.kilometers)} more than 2025`}
                    />
                    <Stat
                        name="Climb"
                        value={formatMeters(TOTAL.climb)}
                        note={`${formatMeters(TOTAL.climb - LAST_YEAR.climb)} more`}
                    />
                    <Stat
                        name="On the trail"
                        value={formatDuration(TOTAL.minutes)}
                        note={`${formatDuration(TOTAL.minutes - LAST_YEAR.minutes)} more`}
                    />
                    <Stat name="Hikes" value={HIKES.length} note={`${HIKES.length - LAST_YEAR.count} more`} />
                </Stats>
                <Section
                    title="By month"
                    titleKind="heading"
                    actions={
                        <SegmentedControl
                            aria-label="What the chart shows"
                            options={[
                                { value: "kilometers", label: "Distance" },
                                { value: "climb", label: "Climb" },
                            ]}
                            value={measure}
                            onChange={setMeasure}
                        />
                    }
                >
                    <BarChart
                        aria-label="By month"
                        bars={bars}
                        format={measure === "kilometers" ? formatKilometers : formatMeters}
                        selectedId={monthId}
                        onSelectedIdChange={setMonthId}
                    />
                </Section>
                <Section
                    title={month ? `Hikes in ${month.name}` : "Hikes"}
                    titleKind="heading"
                    actions={month && <Button onClick={() => setMonthId(undefined)}>Show all</Button>}
                >
                    <ItemList>
                        {(month?.hikes ?? HIKES).map((hike) => (
                            <ItemRow
                                key={hike.id}
                                name={hike.name}
                                note={hike.friends ? `${formatDay(hike.date)}, with ${hike.friends}` : formatDay(hike.date)}
                                icon={<RouteMark hike={hike} />}
                                color="var(--ui-accent-line)"
                                onOpen={() => onOpen(hike.id)}
                            >
                                <Text kind="note" as="span" className="distance">
                                    {formatKilometers(hike.kilometers)}
                                </Text>
                            </ItemRow>
                        ))}
                    </ItemList>
                </Section>
            </Stack>
        </Page>
    );
}

function formatKilometers(value: number): string {
    return `${value.toFixed(1)} km`;
}

function formatMeters(value: number): string {
    return `${value.toLocaleString("en-US")} m`;
}

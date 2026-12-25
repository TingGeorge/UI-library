import { type KeyboardEvent, useState } from "react";
import { EmptyState, Page, Section, Stack, Stat, Stats, Text } from "../../src";
import type { Run } from "./run";
import { TrailMap } from "./TrailMap";

type RunPageProps = {
    run: Run;
};

export function RunPage({ run }: RunPageProps) {
    const [selectedId, setSelectedId] = useState<string>();

    function closeOnEscape(event: KeyboardEvent) {
        if (event.key === "Escape") {
            setSelectedId(undefined);
        }
    }

    return (
        <main>
            <Page width="wide">
                <Stack gap={36}>
                    <Stack gap={24}>
                        <Stack gap={4}>
                            <Text as="h1" kind="title">
                                {run.name}
                            </Text>
                            <Text kind="note">{run.date}</Text>
                        </Stack>
                        <Stats className="trail-numbers">
                            {run.facts.map(({ name, value }) => (
                                <Stat key={name} name={name} value={value} />
                            ))}
                        </Stats>
                    </Stack>

                    <div className="trail-route-box" onKeyDown={closeOnEscape}>
                        <div className="trail-route">
                            <TrailMap run={run} selectedId={selectedId} onSelectedIdChange={setSelectedId} />
                            <Section title="Checkpoints" titleKind="heading">
                                {run.checkpoints.length === 0 && (
                                    <EmptyState
                                        title="No checkpoints"
                                        note="Add them to the route before your next run."
                                    />
                                )}
                                <ul className="trail-checkpoints">
                                    {run.checkpoints.map(({ id, name, kilometer, time }, index) => (
                                        <li key={id}>
                                            <button
                                                type="button"
                                                className="trail-checkpoint"
                                                aria-pressed={id === selectedId}
                                                onClick={() => setSelectedId(id === selectedId ? undefined : id)}
                                            >
                                                <span className="trail-number">{index + 1}</span>
                                                <Text as="span" isTruncated>
                                                    {name}
                                                </Text>
                                                <Text as="span" kind="small">
                                                    {kilometer.toFixed(1)} km
                                                </Text>
                                                <Text as="span" kind="small">
                                                    {time}
                                                </Text>
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </Section>
                        </div>
                    </div>
                </Stack>
            </Page>
        </main>
    );
}

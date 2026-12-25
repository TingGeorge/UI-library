import { useState } from "react";
import {
    Button,
    Divider,
    Section,
    Select,
    SettingRow,
    Stack,
    Switch,
    Tag,
    Text,
    TextField,
} from "../src";
import { Example } from "./pages";

const KINDS = [
    { kind: "display", use: "An almost empty page", sample: "Where to next?" },
    { kind: "title", use: "The thing that is open", sample: "Two days on Qixing ridge" },
    { kind: "heading", use: "The start of a part", sample: "What to bring" },
    { kind: "body", use: "Normal text", sample: "Meet at the trailhead at seven." },
    { kind: "reading", use: "Long text, with more line height", sample: "The first hour is all stone steps." },
    { kind: "note", use: "Explanations", sample: "Only you can see this." },
    { kind: "small", use: "Dates and other details", sample: "Edited yesterday" },
] as const;

const GAPS = [
    { gap: 4, use: "inside one thing" },
    { gap: 8, use: "between buttons" },
    { gap: 12, use: "related things" },
    { gap: 16, use: "related things, a little looser" },
    { gap: 24, use: "between groups" },
    { gap: 36, use: "between parts of a page" },
] as const;

const FACTS = [
    { name: "Distance", value: "12.4 km" },
    { name: "Climb", value: "840 m" },
    { name: "Time", value: "5 h 30 min" },
];

export function LayoutPage() {
    return (
        <>
            <Example title="A page built from parts" note="The plan for a hike, without a single extra style.">
                <div className="cards">
                    <TripPage />
                </div>
            </Example>
            <Example title="Text" note="Choose by purpose. Size, weight and color come together.">
                <Stack gap={16} className="wide">
                    {KINDS.map(({ kind, use, sample }) => (
                        <Stack key={kind} direction="row" gap={24} align="baseline" justify="space-between">
                            <Text kind={kind}>{sample}</Text>
                            <Text kind="small" as="span" className="fixed">
                                {use}
                            </Text>
                        </Stack>
                    ))}
                </Stack>
            </Example>
            <Example title="Divider" note="It can hold a word, for example between two ways to do something.">
                <Stack gap={24} className="wide">
                    <Divider />
                    <Divider>or</Divider>
                </Stack>
            </Example>
            <Example title="Spacing" note="Only these six, so every page has the same rhythm.">
                <Stack gap={12} className="wide">
                    {GAPS.map(({ gap, use }) => (
                        <Stack key={gap} direction="row" gap={24} justify="space-between">
                            <Stack direction="row" gap={gap} aria-hidden="true">
                                <span className="block" />
                                <span className="block" />
                                <span className="block" />
                            </Stack>
                            <Text kind="small" as="span" className="fixed">
                                {gap} px, {use}
                            </Text>
                        </Stack>
                    ))}
                </Stack>
            </Example>
        </>
    );
}

function TripPage() {
    const [isShared, setIsShared] = useState(true);
    const [isJoining, setIsJoining] = useState(false);

    return (
        <Stack gap={36}>
            <Stack gap={24}>
                <Stack direction="row" gap={16} align="start" justify="space-between">
                    <Stack gap={4}>
                        <Text as="h3" kind="title">
                            Two days on Qixing ridge
                        </Text>
                        <Text kind="note">Dec 18 to 19, with Lin</Text>
                    </Stack>
                    <Button variant={isJoining ? "outlined" : "primary"} onClick={() => setIsJoining(!isJoining)}>
                        {isJoining ? "Joined" : "Join"}
                    </Button>
                </Stack>
                <Stack direction="row" gap={36} isWrapping>
                    {FACTS.map(({ name, value }) => (
                        <Stack key={name} gap={0}>
                            <Text kind="small">{name}</Text>
                            <Text kind="heading">{value}</Text>
                        </Stack>
                    ))}
                </Stack>
                <Text kind="reading">
                    The first hour is all stone steps, then a flat path through the grass. Start early, because the
                    ridge is in the fog after one o'clock.
                </Text>
                <Stack direction="row" gap={8} isWrapping>
                    <Tag color="#42a28d">Hiking</Tag>
                    <Tag color="#e49950">Overnight</Tag>
                </Stack>
            </Stack>
            <Divider />
            <Section title="Plan">
                <TextField label="Meeting point" defaultValue="Xiaoyoukeng trailhead" />
            </Section>
            <Section title="Sharing">
                <SettingRow name="Share with Lin" note="Lin can see the route and your photos.">
                    <Switch checked={isShared} onChange={setIsShared} />
                </SettingRow>
                <SettingRow name="Who can join">
                    <Select>
                        <option>Friends</option>
                        <option>Anyone with the link</option>
                    </Select>
                </SettingRow>
                <SettingRow name="Leave this trip" note="Your photos stay with you.">
                    <Button variant="outlined">Leave</Button>
                </SettingRow>
            </Section>
        </Stack>
    );
}

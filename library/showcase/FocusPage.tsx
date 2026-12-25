import { useState } from "react";
import { Button, FocusScreen, FocusShell, Mist, SegmentedControl, Stack, TextField } from "../src";
import { COLOR_CODE, COLORS } from "./CustomizePage";
import { Icon } from "./icons";
import { Example } from "./pages";

type Place = "top" | "side" | "none";

type MistColor = {
    name: string;
    code: string;
    sample?: string;
};

const MIST_COLORS: MistColor[] = [
    { name: "Powder", code: "powder", sample: "#6d95ff" },
    { name: "Apricot", code: "apricot", sample: "#ffbe95" },
    { name: "Main", code: "var(--ui-accent)" },
    ...COLORS.slice(1),
];

export function FocusPage() {
    const [place, setPlace] = useState<Place>("top");
    const [color, setColor] = useState("powder");

    return (
        <>
            <Example
                title="Mist background"
                note="Give it one color and it finds the right shades. “Main” follows the color of the app."
            >
                <Mist className="mist" color={color}>
                    <Icon name="map" />
                </Mist>
                <div className="swatches">
                    {MIST_COLORS.map(({ name, code, sample = code }) => (
                        <button key={name} type="button" aria-pressed={code === color} onClick={() => setColor(code)}>
                            <i style={{ background: sample }} />
                            {name}
                        </button>
                    ))}
                </div>
                <div className="fields">
                    <TextField
                        label="Your own color"
                        placeholder="#4a6fa5"
                        spellCheck={false}
                        onChange={(value) => {
                            if (COLOR_CODE.test(value.trim())) {
                                setColor(value.trim());
                            }
                        }}
                    />
                </div>
            </Example>
            <Example
                title="One question at a time"
                note="For welcome, sign-in and setup screens. The color goes on top, at the side or nowhere."
            >
                <Stack className="wide" gap={16}>
                    <SegmentedControl
                        aria-label="Place"
                        options={[
                            { value: "top", label: "On top" },
                            { value: "side", label: "At the side" },
                            { value: "none", label: "None" },
                        ]}
                        value={place}
                        onChange={setPlace}
                    />
                    <FocusShell
                        className="focus-demo"
                        mist={place === "none" ? undefined : color}
                        mistPlace={place === "side" ? "side" : "top"}
                        icon={<Icon name="map" />}
                    >
                        <FocusScreen
                            title="Name this space"
                            note="You can change it later."
                            footer={
                                <>
                                    <Button>Back</Button>
                                    <Button variant="primary">Continue</Button>
                                </>
                            }
                        >
                            <TextField label="Name" defaultValue="Reading list" />
                        </FocusScreen>
                    </FocusShell>
                </Stack>
            </Example>
        </>
    );
}

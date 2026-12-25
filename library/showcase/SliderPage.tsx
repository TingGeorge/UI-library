import { useState } from "react";
import { NumberField, RangeSlider, SettingRow, Slider, Stack, Text } from "../src";
import { Example } from "./pages";

const HIGHEST_PRICE = 120;

export function SliderPage() {
    const [volume, setVolume] = useState(40);
    const [prices, setPrices] = useState<[number, number]>([20, 80]);
    const [warmth, setWarmth] = useState(40);
    const [contrast, setContrast] = useState(0);
    const [guests, setGuests] = useState(2);

    return (
        <>
            <Example
                title="One number"
                note="For numbers that need not be exact, such as volume."
            >
                <Stack gap={4} className="wide">
                    <Stack direction="row" justify="space-between">
                        <Text>Volume</Text>
                        <Text kind="note">{volume}%</Text>
                    </Stack>
                    <Slider
                        aria-label="Volume"
                        value={volume}
                        onChange={setVolume}
                        format={(percent) => `${percent}%`}
                    />
                </Stack>
            </Example>
            <Example
                title="A range"
                note="The two handles never cross. Click anywhere on the line and the closer one moves there."
            >
                <Stack gap={4} className="wide">
                    <Stack direction="row" justify="space-between">
                        <Text>Price</Text>
                        <Text kind="note">
                            ${prices[0]} to ${prices[1]}
                        </Text>
                    </Stack>
                    <RangeSlider
                        aria-label="Price"
                        max={HIGHEST_PRICE}
                        value={prices}
                        onChange={setPrices}
                        format={(price) => `$${price}`}
                    />
                </Stack>
            </Example>
            <Example
                title="A number that goes both ways"
                note="The fill starts in the middle, so 0 looks untouched. It can also show its own name and number."
            >
                <Stack gap={12} className="wide">
                    <Slider
                        aria-label="Warmth"
                        min={-100}
                        max={100}
                        origin={0}
                        value={warmth}
                        onChange={setWarmth}
                        format={(value) => (value > 0 ? `+${value}` : String(value))}
                        isLabelShown
                    />
                    <Slider
                        aria-label="Contrast"
                        min={-100}
                        max={100}
                        origin={0}
                        value={contrast}
                        onChange={setContrast}
                        isLabelShown
                    />
                </Stack>
            </Example>
            <Example
                title="Step up and down"
                note="For small, exact numbers. Press plus and minus or type. A button fades at the limit."
            >
                <div className="wide">
                    <SettingRow name="Guests" note="Up to 8">
                        <NumberField aria-label="Guests" min={1} max={8} value={guests} onChange={setGuests} />
                    </SettingRow>
                </div>
            </Example>
            <Example title="Disabled">
                <Slider className="wide" aria-label="Brightness" value={60} onChange={() => {}} disabled />
            </Example>
        </>
    );
}

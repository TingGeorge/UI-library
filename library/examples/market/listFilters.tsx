import { Checkbox, type Filter, RangeSlider, Slider, Stack, Text } from "../../src";
import { CATEGORIES, CONDITIONS } from "./data";
import { describeChoices, FARTHEST, type FilterChoices, HIGHEST_PRICE, NO_FILTERS } from "./filters";

export function listFilters(choices: FilterChoices, onChange: (choices: FilterChoices) => void): Filter[] {
    const { categories, prices, conditions, distance } = choices;
    const chosen = describeChoices(choices);

    return [
        {
            name: "Category",
            value: chosen.category,
            onClear: () => onChange({ ...choices, categories: [] }),
            content: (
                <CheckboxList
                    options={CATEGORIES}
                    chosen={categories}
                    onChange={(next) => onChange({ ...choices, categories: next })}
                />
            ),
        },
        {
            name: "Price",
            value: chosen.price,
            onClear: () => onChange({ ...choices, prices: NO_FILTERS.prices }),
            content: (
                <Stack gap={4}>
                    <Text kind="note" className="numbers">
                        ${prices[0]} to ${prices[1]}
                    </Text>
                    <RangeSlider
                        aria-label="Price"
                        max={HIGHEST_PRICE}
                        step={5}
                        value={prices}
                        onChange={(next) => onChange({ ...choices, prices: next })}
                        format={(price) => `$${price}`}
                    />
                </Stack>
            ),
        },
        {
            name: "Condition",
            value: chosen.condition,
            onClear: () => onChange({ ...choices, conditions: [] }),
            content: (
                <CheckboxList
                    options={CONDITIONS}
                    chosen={conditions}
                    onChange={(next) => onChange({ ...choices, conditions: next })}
                />
            ),
        },
        {
            name: "Distance",
            value: chosen.distance,
            onClear: () => onChange({ ...choices, distance: FARTHEST }),
            content: (
                <Stack gap={4}>
                    <Text kind="note" className="numbers">
                        {chosen.distance ?? "Any distance"}
                    </Text>
                    <Slider
                        aria-label="Distance"
                        min={1}
                        max={FARTHEST}
                        value={distance}
                        onChange={(next) => onChange({ ...choices, distance: next })}
                        format={(kilometers) => `${kilometers} kilometers`}
                    />
                </Stack>
            ),
        },
    ];
}

type CheckboxListProps<Name extends string> = {
    options: readonly Name[];
    chosen: Name[];
    onChange: (chosen: Name[]) => void;
};

function CheckboxList<Name extends string>({ options, chosen, onChange }: CheckboxListProps<Name>) {
    function toggle(name: Name, isChosen: boolean) {
        const others = chosen.filter((other) => other !== name);
        onChange(isChosen ? [...others, name] : others);
    }

    return (
        <Stack gap={4}>
            {options.map((name) => (
                <Checkbox
                    key={name}
                    checked={chosen.includes(name)}
                    onChange={(isChecked) => toggle(name, isChecked)}
                >
                    {name}
                </Checkbox>
            ))}
        </Stack>
    );
}

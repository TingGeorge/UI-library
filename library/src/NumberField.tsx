import { type ComponentProps, useState } from "react";
import { Button } from "./Button";
import { Icon } from "./Icon";
import { useWords } from "./words";

type NumberFieldProps = Omit<ComponentProps<"div">, "onChange" | "children"> & {
    value: number;
    onChange: (value: number) => void;
    min?: number;
    max?: number;
    step?: number;
    "aria-label": string;
};

/** For a small number that has to be exact. It can be typed too. */
export function NumberField({
    value,
    onChange,
    min = 0,
    max = Infinity,
    step = 1,
    "aria-label": name,
    className = "",
    ...props
}: NumberFieldProps) {
    const words = useWords();
    // What is typed stays as it is until the field is left, also when it is empty or too much
    const [draft, setDraft] = useState<string>();

    function type(text: string) {
        setDraft(text);
        const typed = Number(text);
        if (text.trim() !== "" && typed >= min && typed <= max) {
            onChange(typed);
        }
    }

    function add(amount: number) {
        setDraft(undefined);
        onChange(Math.min(Math.max(value + amount, min), max));
    }

    return (
        <div className={`ui-number ${className}`} role="group" aria-label={name} {...props}>
            <Button
                icon={<Icon name="minus" />}
                aria-label={words.less}
                aria-disabled={value <= min}
                onClick={() => add(-step)}
            />
            <input
                type="number"
                aria-label={name}
                min={min}
                max={max === Infinity ? undefined : max}
                step={step}
                value={draft ?? value}
                onChange={(event) => type(event.target.value)}
                onBlur={() => setDraft(undefined)}
            />
            <Button
                icon={<Icon name="plus" />}
                aria-label={words.more}
                aria-disabled={value >= max}
                onClick={() => add(step)}
            />
        </div>
    );
}

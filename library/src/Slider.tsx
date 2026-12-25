import type { ComponentProps, CSSProperties, PointerEvent } from "react";
import { useWords } from "./words";

type DivProps = Omit<ComponentProps<"div">, "onChange" | "onPointerDown" | "children">;

type SharedProps = DivProps & {
    min?: number;
    max?: number;
    step?: number;
    "aria-label": string;
    /** Turns a number into words for a screen reader, such as "$20". */
    format?: (value: number) => string;
    disabled?: boolean;
};

type SliderProps = SharedProps & {
    value: number;
    onChange: (value: number) => void;
    /** Where the line starts to fill, for a number that can go both ways, such as 0 between -100 and 100. */
    origin?: number;
    /** Shows the name and the number above it. */
    isLabelShown?: boolean;
};

/** For a number that does not have to be exact. Show the number next to it. */
export function Slider({
    value,
    onChange,
    min = 0,
    max = 100,
    step = 1,
    "aria-label": name,
    format = String,
    origin = min,
    isLabelShown = false,
    disabled,
    className = "",
    style,
    ...props
}: SliderProps) {
    const from = (Math.min(origin, value) - min) / (max - min);
    const to = (Math.max(origin, value) - min) / (max - min);
    const slider = (
        <div
            className={`ui-slider ${className}`}
            data-origin={origin > min || undefined}
            style={{ ...placeFill(from, to), ...style }}
            {...props}
        >
            <input
                type="range"
                aria-label={name}
                aria-valuetext={format(value)}
                min={min}
                max={max}
                step={step}
                disabled={disabled}
                value={value}
                onChange={(event) => onChange(event.target.valueAsNumber)}
            />
        </div>
    );

    if (!isLabelShown) {
        return slider;
    }
    return (
        <div className="ui-slider-named">
            <div aria-hidden="true">
                <span>{name}</span>
                <span>{format(value)}</span>
            </div>
            {slider}
        </div>
    );
}

type RangeSliderProps = SharedProps & {
    value: [number, number];
    onChange: (value: [number, number]) => void;
};

/** From one number to another, such as a price. The two ends never pass each other. */
export function RangeSlider({
    value,
    onChange,
    min = 0,
    max = 100,
    step = 1,
    "aria-label": name,
    format = String,
    disabled,
    className = "",
    style,
    ...props
}: RangeSliderProps) {
    const words = useWords();
    const [low, high] = value;
    const from = (low - min) / (max - min);
    const to = (high - min) / (max - min);
    const shared = { type: "range", min, max, step, disabled };

    // The two inputs lie on top of each other, so only their handles can be pressed. This is for the line
    function moveNearest(event: PointerEvent<HTMLDivElement>) {
        if (disabled || event.target !== event.currentTarget) {
            return;
        }

        const box = event.currentTarget.getBoundingClientRect();
        const pressed = min + ((event.clientX - box.left) / box.width) * (max - min);
        const next = Math.min(Math.max(min + Math.round((pressed - min) / step) * step, min), max);
        const isLowNearer = Math.abs(next - low) < Math.abs(next - high) || next < low;
        onChange(isLowNearer ? [next, high] : [low, next]);
    }

    return (
        <div
            {...props}
            className={`ui-slider ${className}`}
            data-range="true"
            style={{ ...placeFill(from, to), ...style }}
            onPointerDown={moveNearest}
        >
            <input
                {...shared}
                aria-label={words.lowest(name)}
                aria-valuetext={format(low)}
                // At the far right both handles are in one place, and only this one can still move
                style={{ zIndex: from > 0.5 ? 2 : 1 }}
                value={low}
                onChange={(event) => onChange([Math.min(event.target.valueAsNumber, high), high])}
            />
            <input
                {...shared}
                aria-label={words.highest(name)}
                aria-valuetext={format(high)}
                style={{ zIndex: from > 0.5 ? 1 : 2 }}
                value={high}
                onChange={(event) => onChange([low, Math.max(event.target.valueAsNumber, low)])}
            />
        </div>
    );
}

function placeFill(from: number, to: number): CSSProperties {
    return { "--from": from, "--to": to } as CSSProperties;
}

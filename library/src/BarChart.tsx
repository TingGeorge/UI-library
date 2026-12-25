import type { ComponentProps, CSSProperties } from "react";

type Bar = {
    id: string;
    /** Below the bar, so keep it short. */
    label: string;
    /** The whole name for a screen reader, when the label is cut short. */
    name?: string;
    /** From 0 up. */
    value: number;
};

type BarChartProps = Omit<ComponentProps<"div">, "children"> & {
    /** Up to about 12, more get too thin on a phone. */
    bars: Bar[];
    /** How a value is written, such as with a unit. */
    format?: (value: number) => string;
    selectedId?: string;
    /** Undefined when the selected bar is clicked again. Leave it out for a chart that is only there to read. */
    onSelectedIdChange?: (id: string | undefined) => void;
};

/** Compares a few amounts. The highest one shows its value, the others do when they are pointed at. */
export function BarChart({
    bars,
    format = String,
    selectedId,
    onSelectedIdChange,
    className = "",
    ...props
}: BarChartProps) {
    const highest = Math.max(...bars.map(({ value }) => value));
    const highestId = bars.find(({ value }) => value > 0 && value === highest)?.id;

    return (
        <div
            className={`ui-bars ${className}`}
            role="group"
            data-chosen={selectedId !== undefined}
            {...props}
        >
            {bars.map(({ id, label, name = label, value }) => {
                const shared = {
                    className: "ui-bar",
                    style: { "--part": highest > 0 ? value / highest : 0 } as CSSProperties,
                    "aria-label": `${name}, ${format(value)}`,
                    "data-highest": id === highestId,
                };
                const content = (
                    <>
                        <span className="ui-bar-plot">
                            <span className="ui-bar-value">{format(value)}</span>
                            <span className="ui-bar-fill" />
                        </span>
                        <span className="ui-bar-label">{label}</span>
                    </>
                );

                if (!onSelectedIdChange) {
                    return (
                        <div key={id} role="img" {...shared}>
                            {content}
                        </div>
                    );
                }

                return (
                    <button
                        key={id}
                        type="button"
                        aria-pressed={id === selectedId}
                        disabled={value === 0}
                        onClick={() => onSelectedIdChange(id === selectedId ? undefined : id)}
                        {...shared}
                    >
                        {content}
                    </button>
                );
            })}
        </div>
    );
}

import type { ComponentProps, ReactNode } from "react";

type ProgressProps = Omit<ComponentProps<"div">, "children"> & {
    label: string;
    /** More than `max` turns the bar red, such as a budget that is used up. Say so in words as well. */
    value: number;
    max: number;
    /** Shows instead of the label and the numbers, such as "12 GB left". `false` leaves only the bar. */
    text?: ReactNode;
    /** As wide as the room it gets, with the text above the bar. */
    isWide?: boolean;
};

export function Progress({
    label,
    value,
    max,
    text = `${label} ${value} / ${max}`,
    isWide = false,
    className = "",
    ...props
}: ProgressProps) {
    return (
        <div
            className={`ui-progress ${className}`}
            data-wide={isWide || undefined}
            data-over={value > max || undefined}
            {...props}
        >
            {text && <span>{text}</span>}
            <progress aria-label={label} value={value} max={max} />
        </div>
    );
}

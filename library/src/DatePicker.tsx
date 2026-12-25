import { type ComponentProps, useId, useRef } from "react";
import { Button } from "./Button";
import { FloatingPanel } from "./Floating";
import { Icon } from "./Icon";
import { MiniCalendar } from "./MiniCalendar";
import { useWords, type Words } from "./words";

const DAY_LENGTH = 24 * 60 * 60 * 1000;

type ButtonProps = Omit<ComponentProps<"button">, "value" | "onChange" | "children">;

type DatePickerProps = ButtonProps & {
    value: Date | undefined;
    onChange: (date: Date | undefined) => void;
    "aria-label": string;
    /** Offers to go back to no date. */
    isClearable?: boolean;
    /** 0 is Sunday, 1 is Monday, as in Date.getDay(). */
    weekStartsOn?: number;
};

export function DatePicker({
    value,
    onChange,
    "aria-label": name,
    isClearable = true,
    weekStartsOn,
    ...props
}: DatePickerProps) {
    const words = useWords();
    const id = useId();
    const panelRef = useRef<HTMLDivElement>(null);
    const text = value ? formatDate(value, words) : words.pickDate;

    function choose(date: Date | undefined) {
        onChange(date);
        panelRef.current?.hidePopover();
    }

    return (
        <>
            <Button
                variant="outlined"
                icon={<Icon name="calendar" />}
                aria-label={`${name}: ${text}`}
                popoverTarget={id}
                {...props}
            >
                {text}
            </Button>
            <FloatingPanel ref={panelRef} id={id} popover="auto" className="ui-popover ui-date-panel">
                <MiniCalendar value={value ?? new Date()} onChange={choose} weekStartsOn={weekStartsOn} />
                {isClearable && value && (
                    <Button onClick={() => choose(undefined)}>{words.clearDate}</Button>
                )}
            </FloatingPanel>
        </>
    );
}

function formatDate(date: Date, words: Words): string {
    const now = new Date();
    const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
    const nearby = new Map([
        [-1, words.yesterday],
        [0, words.today],
        [1, words.tomorrow],
    ]);
    return (
        nearby.get((day - today) / DAY_LENGTH) ??
        date.toLocaleDateString(words.locale, { month: "short", day: "numeric" })
    );
}

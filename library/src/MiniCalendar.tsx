import { type ComponentProps, type KeyboardEvent, useLayoutEffect, useRef, useState } from "react";
import { Button } from "./Button";
import { Icon } from "./Icon";
import { useWords } from "./words";

/** How many days each key goes on. */
const KEY_STEPS: Record<string, number> = {
    ArrowLeft: -1,
    ArrowRight: 1,
    ArrowUp: -7,
    ArrowDown: 7,
};

type MiniCalendarProps = Omit<ComponentProps<"div">, "onChange" | "children"> & {
    value: Date;
    onChange: (date: Date) => void;
    /** 0 is Sunday, 1 is Monday, as in Date.getDay(). */
    weekStartsOn?: number;
};

/** One month. The Tab key stops at one day, and the arrow keys go to the others. It turns to the month of `value` whenever `value` changes. */
export function MiniCalendar({
    value,
    onChange,
    weekStartsOn = 1,
    className = "",
    ...props
}: MiniCalendarProps) {
    const words = useWords();
    const datesRef = useRef<HTMLDivElement>(null);
    const isMovingWithKeys = useRef(false);
    // The day in it is where the Tab key stops
    const [month, setMonth] = useState(value);
    const [shownValue, setShownValue] = useState(value);

    if (value.getTime() !== shownValue.getTime()) {
        setShownValue(value);
        setMonth(value);
    }

    const today = new Date().toDateString();
    const firstDay = new Date(month.getFullYear(), month.getMonth(), 1);
    const daysBefore = (firstDay.getDay() - weekStartsOn + 7) % 7;
    const weekdays = [...words.weekdays.slice(weekStartsOn), ...words.weekdays.slice(0, weekStartsOn)];

    // Always six rows, so whatever is below stays put when the month changes
    const dates = Array.from({ length: 6 * 7 }, (_, index) => {
        return new Date(month.getFullYear(), month.getMonth(), 1 - daysBefore + index, 12);
    });

    // The day may only be there once its month shows
    useLayoutEffect(() => {
        if (isMovingWithKeys.current) {
            isMovingWithKeys.current = false;
            datesRef.current?.querySelector<HTMLElement>("[tabindex='0']")?.focus();
        }
    }, [month]);

    function moveWithKeys(event: KeyboardEvent) {
        const step = KEY_STEPS[event.key];
        if (!step) {
            return;
        }

        event.preventDefault();
        isMovingWithKeys.current = true;
        setMonth(new Date(month.getFullYear(), month.getMonth(), month.getDate() + step, 12));
    }

    function browse(step: number) {
        setMonth(new Date(month.getFullYear(), month.getMonth() + step, 1));
    }

    function choose(date: Date) {
        setMonth(date);
        onChange(date);
    }

    return (
        <div className={`ui-mini-calendar ${className}`} {...props}>
            <div className="ui-mini-calendar-month">
                <span aria-live="polite">
                    {month.toLocaleDateString(words.locale, { month: "long", year: "numeric" })}
                </span>
                <Button icon={<Icon name="previous" />} aria-label={words.previousMonth} onClick={() => browse(-1)} />
                <Button icon={<Icon name="next" />} aria-label={words.nextMonth} onClick={() => browse(1)} />
            </div>
            <div ref={datesRef} className="ui-mini-calendar-dates" onKeyDown={moveWithKeys}>
                {weekdays.map((weekday) => (
                    <span key={weekday}>{weekday}</span>
                ))}
                {dates.map((date) => (
                    <button
                        key={date.toDateString()}
                        type="button"
                        tabIndex={date.toDateString() === month.toDateString() ? 0 : -1}
                        className={date.getMonth() === month.getMonth() ? undefined : "ui-outside"}
                        aria-label={date.toLocaleDateString(words.locale, { dateStyle: "long" })}
                        aria-pressed={date.toDateString() === value.toDateString()}
                        aria-current={date.toDateString() === today ? "date" : undefined}
                        onClick={() => choose(date)}
                    >
                        {date.getDate()}
                    </button>
                ))}
            </div>
        </div>
    );
}

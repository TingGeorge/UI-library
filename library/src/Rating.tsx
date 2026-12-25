import { type ComponentProps, type CSSProperties, useId } from "react";
import { Text } from "./Text";
import { useWords } from "./words";

const STEPS = [1, 2, 3, 4, 5];

type StarsProps = Omit<ComponentProps<"span">, "children"> & {
    /** From 0 to 5. A part of a star is fine, such as 4.6. */
    value: number;
};

/** Five stars, filled up to the number. */
export function Stars({ value, className = "", style, ...props }: StarsProps) {
    const words = useWords();

    return (
        <span
            className={`ui-stars ${className}`}
            role="img"
            aria-label={words.stars(value)}
            style={{ "--part": value / STEPS.length, ...style } as CSSProperties}
            {...props}
        />
    );
}

type RatingProps = Omit<ComponentProps<"span">, "children"> & {
    value: number;
    /** How many people gave one. */
    count?: number;
};

/** One star and the number, short enough to go next to a name. */
export function Rating({ value, count, className = "", ...props }: RatingProps) {
    const words = useWords();

    return (
        <span className={`ui-rating ${className}`} {...props}>
            <span className="ui-unseen">
                {words.stars(value)}
                {count !== undefined && `, ${words.reviewCount(count)}`}
            </span>
            <span className="ui-star" aria-hidden="true" />
            <strong aria-hidden="true">{value.toFixed(1)}</strong>
            {count !== undefined && <span aria-hidden="true">({count})</span>}
        </span>
    );
}

type RatingBarsProps = Omit<ComponentProps<"ul">, "children"> & {
    /** Every rating that was given, from 1 to 5. */
    ratings: number[];
};

/** How often each number of stars was given. */
export function RatingBars({ ratings, className = "", ...props }: RatingBarsProps) {
    const words = useWords();

    return (
        <ul className={`ui-rating-bars ${className}`} {...props}>
            {STEPS.toReversed().map((step) => {
                const count = ratings.filter((given) => given === step).length;
                const part = ratings.length > 0 ? count / ratings.length : 0;
                return (
                    <li key={step}>
                        <span className="ui-unseen">
                            {words.stars(step)}: {count}
                        </span>
                        <span aria-hidden="true">{step}</span>
                        <i style={{ "--part": part } as CSSProperties} />
                        <span aria-hidden="true">{count}</span>
                    </li>
                );
            })}
        </ul>
    );
}

type StarPickerProps = Omit<ComponentProps<"div">, "onChange" | "children"> & {
    /** Undefined until a star is chosen. */
    value: number | undefined;
    onChange: (value: number) => void;
    "aria-label": string;
};

export function StarPicker({ value, onChange, className = "", ...props }: StarPickerProps) {
    const words = useWords();
    const id = useId();

    return (
        <div className={`ui-star-picker ${className}`} role="radiogroup" {...props}>
            {STEPS.map((step) => (
                <label key={step}>
                    <input
                        type="radio"
                        name={id}
                        aria-label={`${words.stars(step)}, ${words.starNames[step - 1]}`}
                        checked={step === value}
                        onChange={() => onChange(step)}
                    />
                    <span className="ui-star" />
                </label>
            ))}
            <Text as="span" kind="note">
                {value ? words.starNames[value - 1] : words.chooseStars}
            </Text>
        </div>
    );
}

import type { ComponentProps, CSSProperties, ReactNode } from "react";

type DivProps = Omit<ComponentProps<"div">, "onChange" | "children">;

type SegmentedControlProps<Value extends string> = DivProps & {
    options: {
        value: Value;
        /** Text or an icon. An icon also needs a `name`. */
        label: ReactNode;
        name?: string;
        disabled?: boolean;
    }[];
    value: Value;
    onChange: (value: Value) => void;
    "aria-label": string;
};

/** Switches between a few views of the same content. */
export function SegmentedControl<Value extends string>({
    options,
    value,
    onChange,
    className = "",
    style,
    ...props
}: SegmentedControlProps<Value>) {
    const position = {
        "--count": options.length,
        "--index": options.findIndex((option) => option.value === value),
        ...style,
    } as CSSProperties;

    return (
        <div role="group" className={`ui-segmented ${className}`} style={position} {...props}>
            {options.map((option) => (
                <button
                    key={option.value}
                    type="button"
                    aria-label={option.name}
                    aria-pressed={option.value === value}
                    disabled={option.disabled}
                    onClick={() => onChange(option.value)}
                >
                    {option.label}
                </button>
            ))}
        </div>
    );
}

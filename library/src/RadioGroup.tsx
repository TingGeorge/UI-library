import { type ComponentProps, type ReactNode, useId } from "react";

type RadioGroupProps<Value extends string> = Omit<ComponentProps<"div">, "onChange" | "children"> & {
    options: {
        value: Value;
        label: ReactNode;
        disabled?: boolean;
    }[];
    value: Value;
    onChange: (value: Value) => void;
    "aria-label": string;
    /** "column" is for longer answers, each on a line of its own. */
    direction?: "row" | "column";
};

export function RadioGroup<Value extends string>({
    options,
    value,
    onChange,
    direction = "row",
    className = "",
    ...props
}: RadioGroupProps<Value>) {
    const id = useId();

    return (
        <div role="radiogroup" className={`ui-radios ${className}`} data-direction={direction} {...props}>
            {options.map((option) => (
                <label key={option.value}>
                    <input
                        type="radio"
                        name={id}
                        checked={option.value === value}
                        disabled={option.disabled}
                        onChange={() => onChange(option.value)}
                    />
                    {option.label}
                </label>
            ))}
        </div>
    );
}

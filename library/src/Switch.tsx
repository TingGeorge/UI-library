import type { ComponentProps } from "react";

type SwitchProps = Omit<ComponentProps<"input">, "type" | "role" | "onChange"> & {
    onChange?: (isOn: boolean) => void;
};

/** Name it by wrapping it in a <label> with its text, or with aria-label. */
export function Switch({ onChange, className = "", ...props }: SwitchProps) {
    return (
        <input
            {...props}
            type="checkbox"
            role="switch"
            className={`ui-switch ${className}`}
            onChange={(event) => onChange?.(event.target.checked)}
        />
    );
}

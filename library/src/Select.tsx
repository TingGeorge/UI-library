import type { ComponentProps } from "react";

type SelectProps = Omit<ComponentProps<"select">, "onChange"> & {
    onChange?: (value: string) => void;
    /**
     * "outlined" has a frame and an arrow, "plain" is only the words. Without it a `Composer` shows
     * "plain" and every other place "outlined".
     */
    variant?: "outlined" | "plain";
};

/** Takes <option> children. Name it by wrapping it in a <label> with its text, or with aria-label. */
export function Select({ onChange, variant, className = "", ...props }: SelectProps) {
    return (
        <select
            className={`ui-select ${className}`}
            data-variant={variant}
            {...props}
            onChange={(event) => onChange?.(event.target.value)}
        />
    );
}

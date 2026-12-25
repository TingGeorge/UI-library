import type { ComponentProps, CSSProperties, ReactNode } from "react";

type CheckboxProps = Omit<ComponentProps<"input">, "type" | "color" | "onChange" | "children"> & {
    /** Leave it out next to what it selects, and give it an `aria-label`. */
    children?: ReactNode;
    onChange?: (isChecked: boolean) => void;
    /** Any CSS colour, for example that of the category it stands for. Ink by default. */
    color?: string;
};

export function Checkbox({ children, color, onChange, className = "", ...props }: CheckboxProps) {
    const colorStyle = color
        ? ({ "--color": color, "--line": color, "--tick": "white" } as CSSProperties)
        : undefined;

    return (
        <label className={`ui-checkbox ${className}`} style={colorStyle}>
            <input {...props} type="checkbox" onChange={(event) => onChange?.(event.target.checked)} />
            {children}
        </label>
    );
}

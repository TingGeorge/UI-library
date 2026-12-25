import type { ComponentProps } from "react";

type TextAreaProps = Omit<ComponentProps<"textarea">, "onChange"> & {
    label: string;
    /** For a field that needs no words. Screen readers still read them. */
    isLabelHidden?: boolean;
    onChange?: (value: string) => void;
};

/** Grows with its text up to about nine lines, then scrolls. */
export function TextArea({ label, isLabelHidden = false, onChange, ...props }: TextAreaProps) {
    return (
        <label className="ui-area">
            <span className={isLabelHidden ? "ui-unseen" : ""}>{label}</span>
            <textarea {...props} onChange={(event) => onChange?.(event.target.value)} />
        </label>
    );
}

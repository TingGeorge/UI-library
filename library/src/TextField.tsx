import { type ComponentProps, useId } from "react";

type TextFieldProps = Omit<ComponentProps<"input">, "onChange"> & {
    label: string;
    /** For a field that needs no words, such as the one to add a row to a list. Screen readers still read them. */
    isLabelHidden?: boolean;
    onChange?: (value: string) => void;
    note?: string;
    /** Replaces the note and marks the field as wrong. */
    error?: string;
};

export function TextField({ label, isLabelHidden = false, note, error, onChange, ...props }: TextFieldProps) {
    const id = useId();
    const noteId = `${id}-note`;
    const shownNote = error ?? note;

    return (
        <div className="ui-field">
            <label className={isLabelHidden ? "ui-unseen" : ""} htmlFor={id}>
                {label}
            </label>
            <input
                id={id}
                aria-invalid={error !== undefined}
                aria-describedby={shownNote ? noteId : undefined}
                {...props}
                onChange={(event) => onChange?.(event.target.value)}
            />
            {shownNote && <small id={noteId}>{shownNote}</small>}
        </div>
    );
}

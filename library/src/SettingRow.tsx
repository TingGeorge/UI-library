import type { ComponentProps, MouseEvent, ReactNode } from "react";

type SettingRowProps = Omit<ComponentProps<"label">, "onClick"> & {
    name: ReactNode;
    note?: ReactNode;
    /** What changes it, such as a `Switch`, a `Select` or a `Button`. */
    children: ReactNode;
};

/** One line in a `Section`: what it is on the left, the control on the right. */
export function SettingRow({ name, note, className = "", children, ...props }: SettingRowProps) {
    // The text belongs to the control, but it must never press a button such as "Delete"
    function leaveButtonsAlone(event: MouseEvent<HTMLLabelElement>) {
        const { control } = event.currentTarget;
        const isText = !(event.target as Element).closest("button, input, select, a, [popover]");
        if (control instanceof HTMLButtonElement && isText) {
            event.preventDefault();
        }
    }

    return (
        <label {...props} className={`ui-setting ${className}`} onClick={leaveButtonsAlone}>
            <span>
                {name}
                {note && <small>{note}</small>}
            </span>
            {children}
        </label>
    );
}

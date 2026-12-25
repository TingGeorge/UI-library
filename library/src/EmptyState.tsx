import type { ComponentProps, ReactNode } from "react";

type EmptyStateProps = Omit<ComponentProps<"div">, "title"> & {
    icon?: ReactNode;
    title: ReactNode;
    /** What to do next. */
    note?: ReactNode;
    /** `small` is for a column, a card or a panel, where the room above and below would look too empty. */
    size?: "small" | "medium";
};

/** A button that does what the note says goes inside. */
export function EmptyState({
    icon,
    title,
    note,
    size = "medium",
    className = "",
    children,
    ...props
}: EmptyStateProps) {
    return (
        <div className={`ui-empty ${className}`} data-size={size} {...props}>
            {icon}
            <strong>{title}</strong>
            {note && <span>{note}</span>}
            {children}
        </div>
    );
}

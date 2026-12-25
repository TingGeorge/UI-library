import { type ComponentProps, type ReactNode, useId } from "react";

export type CardProps = Omit<ComponentProps<"section">, "title"> & {
    title: ReactNode;
    icon?: ReactNode;
    /** A few quiet words next to the title. */
    note?: ReactNode;
    /** Goes right after the note. A plain `Button` gets small here. */
    actions?: ReactNode;
    /** The whole card opens something. Buttons in it still work on their own. */
    onOpen?: () => void;
    /** Whether what it opens is showing beside it right now. */
    isOpen?: boolean;
};

/** A frame with a title. What is inside is up to the app. */
export function Card({
    title,
    icon,
    note,
    actions,
    onOpen,
    isOpen,
    className = "",
    children,
    ...props
}: CardProps) {
    const titleId = useId();

    return (
        <section className={`ui-card ${className}`} data-opened={isOpen} aria-labelledby={titleId} {...props}>
            <header>
                {icon}
                {!onOpen && <strong id={titleId}>{title}</strong>}
                {onOpen && (
                    <button
                        type="button"
                        className="ui-card-open"
                        id={titleId}
                        aria-expanded={isOpen}
                        onClick={onOpen}
                    >
                        {title}
                    </button>
                )}
                {note && <span>{note}</span>}
                {actions}
            </header>
            {children}
        </section>
    );
}

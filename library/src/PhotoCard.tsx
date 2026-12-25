import type { ComponentProps, ReactNode } from "react";

/** As many cards next to each other as there is room for, and never fewer than two. */
export function CardGrid({ className = "", ...props }: ComponentProps<"ul">) {
    return <ul className={`ui-card-grid ${className}`} {...props} />;
}

type PhotoCardProps = Omit<ComponentProps<"li">, "children"> & {
    image: string;
    name: ReactNode;
    /** What matters most, such as a price. */
    value?: ReactNode;
    /** A few quiet words at the end of the same line. */
    note?: ReactNode;
    /** On the photo, such as a `Tag`. */
    badge?: ReactNode;
    /** An icon `Button` on the photo, such as one to save it. */
    actions?: ReactNode;
    /** Leave it out for a card that is only there to look at. */
    onOpen?: () => void;
};

/** Something that is chosen by its picture. Goes in a `CardGrid`. */
export function PhotoCard({
    image,
    name,
    value,
    note,
    badge,
    actions,
    onOpen,
    className = "",
    ...props
}: PhotoCardProps) {
    const content = (
        <>
            <img src={image} alt="" />
            <span className="ui-photo-card-name">{name}</span>
            {(value || note) && (
                <span className="ui-photo-card-line">
                    {value && <strong>{value}</strong>}
                    {note && <small>{note}</small>}
                </span>
            )}
        </>
    );

    return (
        <li className={`ui-photo-card ${className}`} {...props}>
            {!onOpen && <div className="ui-photo-card-open">{content}</div>}
            {onOpen && (
                <button type="button" className="ui-photo-card-open" onClick={onOpen}>
                    {content}
                </button>
            )}
            {badge && <div className="ui-photo-card-badge">{badge}</div>}
            {actions && <div className="ui-photo-card-action">{actions}</div>}
        </li>
    );
}

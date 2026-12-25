import { type ComponentProps, createContext, type ReactNode, use } from "react";
import { MoveHandle } from "./MoveHandle";
import { Thumbnail, type ThumbnailProps } from "./Thumbnail";
import { useWords } from "./words";

type ItemListProps = ComponentProps<"ul"> & {
    /** Adds a handle to every row, so people can put them in their own order. Each row needs its own `key`. */
    onMove?: (from: number, to: number) => void;
};

const MoveContext = createContext<ItemListProps["onMove"]>(undefined);

/** Rows to read, not to compare. For columns that can be sorted there is `Table`. */
export function ItemList({ onMove, className = "", children, ...props }: ItemListProps) {
    return (
        <div className="ui-items-box">
            <ul className={`ui-items ${className}`} {...props}>
                <MoveContext value={onMove}>{children}</MoveContext>
            </ul>
        </div>
    );
}

type ItemRowProps = Omit<ComponentProps<"li">, "color"> & ThumbnailProps & {
    /** Your own mark in front of the name, such as an `Avatar` or a number. Shows as it is, up to 32 px wide. */
    mark?: ReactNode;
    name: ReactNode;
    /** Shows a long name completely, on several lines. For questions, steps and other sentences. */
    isNameWrapping?: boolean;
    /** The second line. */
    note?: ReactNode;
    /** At the far end of the name, such as a time or an amount. */
    detail?: ReactNode;
    /** Not seen yet, such as an unread message. */
    isNew?: boolean;
    /** The one it is about right now, such as the song that plays. */
    isCurrent?: boolean;
    /** Whether what it opens is showing beside it right now. Leave it out when it goes to another page. */
    isOpen?: boolean;
    /** Leave it out for a row that is only there to read. */
    onOpen?: () => void;
    /** Adds a checkbox, and a click anywhere on the row ticks it. For things to do, to buy or to choose. */
    isChecked?: boolean;
    onCheckedChange?: (isChecked: boolean) => void;
    /** What a tick means: "done" crosses the name out, "selected" makes the row grey. */
    checkedLook?: "done" | "selected";
    /** What can be done with it. Goes below the text when there is little room. */
    children?: ReactNode;
};

export function ItemRow({
    mark,
    name,
    isNameWrapping = false,
    note,
    detail,
    isNew = false,
    isCurrent = false,
    image,
    icon,
    color,
    isOpen,
    onOpen,
    isChecked,
    onCheckedChange,
    checkedLook = "done",
    className = "",
    children,
    ...props
}: ItemRowProps) {
    const words = useWords();
    const onMove = use(MoveContext);
    const content = (
        <>
            {mark && <span className="ui-item-mark">{mark}</span>}
            {(image || icon) && <Thumbnail image={image} icon={icon} color={color} />}
            <span className="ui-item-text">
                <span
                    className="ui-item-name"
                    data-new={isNew || undefined}
                    data-wrapping={isNameWrapping || undefined}
                >
                    <span>{name}</span>
                    {isNew && <span role="img" aria-label={words.isNew} />}
                    {detail !== undefined && <small>{detail}</small>}
                </span>
                {note && <small>{note}</small>}
            </span>
        </>
    );

    return (
        <li
            className={`ui-item ${className}`}
            data-opened={isOpen || isCurrent || (isChecked && checkedLook === "selected")}
            data-done={(isChecked && checkedLook === "done") || undefined}
            aria-current={isCurrent || undefined}
            {...props}
        >
            {isChecked !== undefined && (
                <label className="ui-item-open">
                    <span className="ui-checkbox">
                        <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(event) => onCheckedChange?.(event.target.checked)}
                        />
                    </span>
                    {content}
                </label>
            )}
            {isChecked === undefined && !onOpen && <div className="ui-item-open">{content}</div>}
            {isChecked === undefined && onOpen && (
                <button type="button" className="ui-item-open" aria-expanded={isOpen} onClick={onOpen}>
                    {content}
                </button>
            )}
            {(children || onMove) && (
                <div className="ui-item-actions">
                    {children}
                    {onMove && <MoveHandle onMove={onMove} />}
                </div>
            )}
        </li>
    );
}

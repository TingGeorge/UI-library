import type { ComponentProps, ReactNode } from "react";
import { Icon } from "./Icon";

type FoldProps = Omit<ComponentProps<"details">, "title" | "open"> & {
    title: ReactNode;
    /** A few words that say enough to leave it closed, such as "3 files". */
    note?: ReactNode;
    /** In front of the title, such as a `StatusMark`. */
    mark?: ReactNode;
    /** How it starts. Afterwards the person decides, until this changes. */
    isOpen?: boolean;
};

/** One line that opens to show more. For details that most people do not need right now. */
export function Fold({
    title,
    note,
    mark,
    isOpen = false,
    className = "",
    children,
    ...props
}: FoldProps) {
    return (
        <details className={`ui-fold ${className}`} open={isOpen} {...props}>
            <summary>
                {mark}
                {title}
                {note && <small>{note}</small>}
                <Icon name="down" />
            </summary>
            <div className="ui-fold-content">{children}</div>
        </details>
    );
}

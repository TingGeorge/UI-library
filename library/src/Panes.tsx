import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { useFollowEnd } from "./useFollowEnd";

/** Parts of the window next to each other, such as a list and what is open in it. A `SidePanel` goes last. */
export function Panes({ className = "", ...props }: ComponentProps<"div">) {
    return <div className={`ui-panes ${className}`} {...props} />;
}

type PaneProps = ComponentProps<"div"> & {
    /** In pixels, for a list beside the content. Without it the pane takes the room that is left. */
    width?: number;
    /** Stays at the top while the rest scrolls, for example a search field. */
    header?: ReactNode;
    /** Stays at the bottom while the rest scrolls, for example a message box. As wide as the `Page` above it. */
    footer?: ReactNode;
    /** Stays at the end while something is added there, such as new messages. Not while someone reads further up. */
    isFollowingEnd?: boolean;
};

/** Scrolls by itself. Give it a new `key` when it shows something else, so it starts at the top again. */
export function Pane({
    width,
    header,
    footer,
    isFollowingEnd = false,
    className = "",
    style,
    children,
    ...props
}: PaneProps) {
    const { scrollRef, contentRef } = useFollowEnd(isFollowingEnd);
    const size: CSSProperties | undefined = width ? { flex: "none", width, ...style } : style;

    return (
        <div className={`ui-pane ${className}`} style={size} {...props}>
            {header && <div className="ui-pane-top">{header}</div>}
            <div ref={scrollRef} className="ui-pane-scroll">
                <div ref={contentRef} className="ui-pane-content">
                    {children}
                </div>
            </div>
            {footer && <div className="ui-pane-bottom">{footer}</div>}
        </div>
    );
}

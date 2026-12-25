import type { CSSProperties, ElementType, HTMLAttributes } from "react";

type StackProps = HTMLAttributes<HTMLElement> & {
    direction?: "column" | "row";
    /**
     * The only distances there are, so everything keeps the same rhythm: 4 inside one thing, 8 between
     * buttons, 12 and 16 between related things, 24 between groups and 36 between parts of a page.
     */
    gap?: 0 | 4 | 8 | 12 | 16 | 24 | 36;
    /** Across the direction. A row is centered unless this says otherwise. */
    align?: "start" | "center" | "end" | "stretch" | "baseline";
    /** Along the direction. "space-between" pushes the last one to the far end. */
    justify?: "start" | "center" | "end" | "space-between";
    /** Lets a row continue on the next line when there is no room. */
    isWrapping?: boolean;
    /** The tag, such as "ul", "form" or "label". */
    as?: ElementType;
};

/** Puts things below or next to each other. */
export function Stack({
    direction = "column",
    gap = 12,
    align = direction === "row" ? "center" : "stretch",
    justify,
    isWrapping = false,
    as: Tag = "div",
    className = "",
    style,
    ...props
}: StackProps) {
    const layout: CSSProperties = {
        flexDirection: direction,
        flexWrap: isWrapping ? "wrap" : undefined,
        gap,
        alignItems: align,
        justifyContent: justify,
        ...style,
    };

    return <Tag className={`ui-stack ${className}`} style={layout} {...props} />;
}

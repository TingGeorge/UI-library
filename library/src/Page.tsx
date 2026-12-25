import type { ComponentProps } from "react";

type PageProps = ComponentProps<"div"> & {
    /** "narrow" for forms and settings, "normal" for text and lists, "wide" for rows with many parts. */
    width?: "narrow" | "normal" | "wide";
};

/** A centered column with room around it. Lines do not get longer in a large window. */
export function Page({ width = "normal", className = "", ...props }: PageProps) {
    return <div className={`ui-page ui-page-${width} ${className}`} {...props} />;
}

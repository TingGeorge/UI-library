import type { HTMLAttributes } from "react";

type TextProps = HTMLAttributes<HTMLElement> & {
    /**
     * What the text is for, which decides its size, weight and color. "display" greets on an almost
     * empty page, "title" names what is open, "heading" starts a part, "reading" is for long text,
     * "note" explains something and "small" is for details such as a date.
     */
    kind?: "display" | "title" | "heading" | "body" | "reading" | "note" | "small";
    /** Only to change the color that comes with the kind. */
    tone?: "normal" | "muted" | "danger";
    /** The tag. It changes what the text means to a screen reader, not how it looks. */
    as?: "h1" | "h2" | "h3" | "h4" | "p" | "span" | "div" | "strong" | "time" | "dt" | "dd" | "li";
    /** Stays on one line and ends in "…" when there is no room. */
    isTruncated?: boolean;
};

export function Text({
    kind = "body",
    tone,
    as: Tag = "p",
    isTruncated = false,
    className = "",
    ...props
}: TextProps) {
    return (
        <Tag
            className={`ui-text ui-text-${kind} ${className}`}
            data-tone={tone}
            data-truncated={isTruncated || undefined}
            {...props}
        />
    );
}

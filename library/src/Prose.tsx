import type { ComponentProps } from "react";

/**
 * Long text with ordinary tags inside: headings, paragraphs, lists, links, quotes, pictures and code.
 * For an article, a note, a message or an answer from AI. Can also be edited with `contentEditable`.
 */
export function Prose({ className = "", ...props }: ComponentProps<"div">) {
    return <div className={`ui-prose ${className}`} {...props} />;
}

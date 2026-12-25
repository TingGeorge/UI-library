import type { ComponentProps } from "react";

/** A light passes over the words while something is being made. Say what, such as "Writing…". */
export function WorkingText({ className = "", ...props }: ComponentProps<"span">) {
    return <span className={`ui-working ${className}`} {...props} />;
}

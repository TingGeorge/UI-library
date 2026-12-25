import type { ComponentProps } from "react";

type DotProps = ComponentProps<"i"> & {
    color: string;
};

/** The colour of a category, in front of its name. Fits where an icon goes. */
export function Dot({ color, className = "", style, ...props }: DotProps) {
    return <i className={`ui-dot ${className}`} style={{ background: color, ...style }} {...props} />;
}

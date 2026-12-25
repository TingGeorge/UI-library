import type { ComponentProps, CSSProperties } from "react";

type TagProps = ComponentProps<"span"> & {
    /** Any CSS colour. The background is a light tint of it and the text a dark one. Gray when left out. */
    color?: string;
};

export function Tag({ color = "var(--ui-muted)", className = "", style, ...props }: TagProps) {
    return (
        <span
            className={`ui-tag ${className}`}
            style={{ "--color": color, ...style } as CSSProperties}
            {...props}
        />
    );
}

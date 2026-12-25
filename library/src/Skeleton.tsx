import type { ComponentProps, ReactNode } from "react";
import { useWords } from "./words";

type SkeletonProps = Omit<ComponentProps<"span">, "children"> & {
    /** "text" is as tall as one line of the text it stands in. "box" and "circle" need a height. */
    shape?: "text" | "box" | "circle";
    /** Any CSS size. */
    width?: number | string;
    height?: number | string;
};

/** Holds the place of something that is still loading. Put it where that will be, so nothing moves later. */
export function Skeleton({
    shape = "text",
    width,
    height,
    className = "",
    style,
    ...props
}: SkeletonProps) {
    return (
        <span
            className={`ui-skeleton ${className}`}
            data-shape={shape}
            style={{ width, height, ...style }}
            aria-hidden="true"
            {...props}
        />
    );
}

type LoadingProps = Omit<ComponentProps<"div">, "children"> & {
    /** What a screen reader says instead of reading the gray shapes. */
    label?: string;
    children: ReactNode;
};

/** Around all the gray shapes that load together. */
export function Loading({ label, children, ...props }: LoadingProps) {
    const words = useWords();

    return (
        <div role="status" {...props}>
            <span className="ui-unseen">{label ?? words.loading}</span>
            <div aria-hidden="true">{children}</div>
        </div>
    );
}

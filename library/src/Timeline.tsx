import type { ComponentProps, ReactNode } from "react";
import { Stack } from "./Stack";
import { Text } from "./Text";

/** Things in the order they happened. */
export function Timeline({ className = "", children, ...props }: ComponentProps<"ol">) {
    return (
        <ol className={`ui-timeline ${className}`} {...props}>
            {children}
        </ol>
    );
}

type TimelineItemProps = Omit<ComponentProps<"li">, "title"> & {
    /** A time or a short date. The widest one decides how much room they all get. */
    time?: ReactNode;
    title: ReactNode;
    note?: ReactNode;
    /** The one being read, or where things are right now. */
    isCurrent?: boolean;
    /** Anything below the text, such as photos. */
    children?: ReactNode;
};

export function TimelineItem({
    time,
    title,
    note,
    isCurrent = false,
    className = "",
    children,
    ...props
}: TimelineItemProps) {
    return (
        <li className={`ui-moment ${className}`} aria-current={isCurrent || undefined} {...props}>
            {time && (
                <Text as="span" kind="small" className="ui-moment-time">
                    {time}
                </Text>
            )}
            <Stack gap={12} className="ui-moment-content">
                <div>
                    <Text as="h3" kind="heading">
                        {title}
                    </Text>
                    {note && <Text tone="muted">{note}</Text>}
                </div>
                {children}
            </Stack>
        </li>
    );
}

import type { ComponentProps, ReactNode } from "react";
import { Text } from "./Text";

/** A few numbers next to each other. They continue below when there is little room. */
export function Stats({ className = "", children, ...props }: ComponentProps<"dl">) {
    return (
        <div className="ui-stats-box">
            <dl className={`ui-stats ${className}`} {...props}>
                {children}
            </dl>
        </div>
    );
}

type StatProps = Omit<ComponentProps<"div">, "children"> & {
    name: ReactNode;
    value: ReactNode;
    /** Below the number, such as how much it changed. */
    note?: ReactNode;
};

export function Stat({ name, value, note, ...props }: StatProps) {
    return (
        <div {...props}>
            <Text as="dt" kind="small">
                {name}
            </Text>
            <Text as="dd" kind="title">
                {value}
            </Text>
            {note && (
                <Text as="dd" kind="small">
                    {note}
                </Text>
            )}
        </div>
    );
}

import type { ComponentProps } from "react";

export type Status = "next" | "working" | "waiting" | "paused" | "done" | "failed" | "skipped";

type StatusMarkProps = Omit<ComponentProps<"span">, "children"> & {
    status: Status;
};

/** Only a picture. Put words next to it that say the same. */
export function StatusMark({ status, className = "", ...props }: StatusMarkProps) {
    return (
        <span className={`ui-mark ${className}`} data-status={status} aria-hidden="true" {...props}>
            {status === "done" && (
                <svg viewBox="0 0 24 24">
                    <path d="m6 12.5 4 4 8-9" />
                </svg>
            )}
            {status === "failed" && (
                <svg viewBox="0 0 24 24">
                    <path d="m7 7 10 10M17 7 7 17" />
                </svg>
            )}
        </span>
    );
}

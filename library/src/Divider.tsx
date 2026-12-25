import type { HTMLAttributes } from "react";

/** A line. With a word in it, such as "or", it stands between two ways to do the same. */
export function Divider({ className = "", children, ...props }: HTMLAttributes<HTMLElement>) {
    if (children) {
        return (
            <div className={`ui-divider-words ${className}`} {...props}>
                {children}
            </div>
        );
    }
    return <hr className={`ui-divider ${className}`} {...props} />;
}

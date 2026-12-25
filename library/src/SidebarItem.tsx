import type { ComponentProps, ReactNode } from "react";

type SidebarItemProps = ComponentProps<"button"> & {
    icon?: ReactNode;
    /** The keys that do the same. Not shown on a touch screen. */
    shortcut?: string;
    /** How many are in there, or are new. */
    count?: number;
    isSelected?: boolean;
};

export function SidebarItem({
    icon,
    shortcut,
    count,
    isSelected = false,
    children,
    className = "",
    type = "button",
    ...props
}: SidebarItemProps) {
    return (
        <button
            type={type}
            className={`ui-sidebar-item ${className}`}
            aria-current={isSelected || undefined}
            {...props}
        >
            {icon}
            <span>{children}</span>
            {count !== undefined && <small>{count}</small>}
            {shortcut && <kbd>{shortcut}</kbd>}
        </button>
    );
}

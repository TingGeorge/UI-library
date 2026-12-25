import type { ComponentProps, ReactNode } from "react";
import { Button } from "./Button";
import { Icon } from "./Icon";
import { Text } from "./Text";
import { useWords } from "./words";

const PATHS = {
    note: "M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM12 11.5V16M12 8h.01",
    warning: "M12 4.5 20.5 19h-17L12 4.5ZM12 10.5V14M12 16.5h.01",
    danger: "M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM12 8v4.5M12 16h.01",
    success: "M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM8.5 12.3l2.4 2.4 4.6-5",
};

type NoticeProps = Omit<ComponentProps<"div">, "title"> & {
    tone?: keyof typeof PATHS;
    /** Instead of the icon that comes with the tone. */
    icon?: ReactNode;
    title?: ReactNode;
    /** Buttons for what the reader can do about it. */
    actions?: ReactNode;
    /** Adds the button. Without it the message stays until the app takes it away. */
    onClose?: () => void;
};

/** Stays on the page, next to what it is about. For something that passes by itself use a Toast. */
export function Notice({
    tone = "note",
    icon,
    title,
    actions,
    onClose,
    children,
    className = "",
    ...props
}: NoticeProps) {
    const words = useWords();

    return (
        <div
            className={`ui-notice ${className}`}
            data-tone={tone}
            data-closable={onClose !== undefined}
            role={tone === "danger" ? "alert" : "status"}
            {...props}
        >
            <div className="ui-notice-content">
                {icon ?? (
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d={PATHS[tone]} />
                    </svg>
                )}
                <div className="ui-notice-text">
                    {title && (
                        <Text as="div" kind="heading">
                            {title}
                        </Text>
                    )}
                    {children && <Text as="div">{children}</Text>}
                </div>
                {actions && <div className="ui-notice-actions">{actions}</div>}
            </div>
            {onClose && (
                <Button
                    className="ui-notice-close"
                    icon={<Icon name="close" />}
                    aria-label={words.close}
                    onClick={onClose}
                />
            )}
        </div>
    );
}

import type { ComponentProps, ReactNode } from "react";

type MessageProps = ComponentProps<"div"> & {
    /** From the person who uses the app. It is at the right, on grey. */
    isOwn?: boolean;
    /** Such as an `Avatar`. `false` keeps its room, for the next message of the same person. */
    mark?: ReactNode;
    /** Leave it out when it is clear who writes, such as the answers of an AI. */
    name?: ReactNode;
    /** Next to the name, such as the time. */
    detail?: ReactNode;
    /** Below it, such as "Read". */
    note?: ReactNode;
    /** Files or pictures that came with it. They stand above the text, without the grey. */
    attachments?: ReactNode;
    /** What can be done with it. With a mouse they show while it is over the message. */
    actions?: ReactNode;
};

/** One message in a conversation. For long answers put a `Prose` inside. */
export function Message({
    isOwn = false,
    mark,
    name,
    detail,
    note,
    attachments,
    actions,
    className = "",
    children,
    ...props
}: MessageProps) {
    return (
        <div className={`ui-message ${className}`} data-own={isOwn || undefined} {...props}>
            {mark !== undefined && <div className="ui-message-mark">{mark}</div>}
            <div className="ui-message-main">
                {(name || detail) && (
                    <div className="ui-message-top">
                        {name && <strong>{name}</strong>}
                        {detail && <small>{detail}</small>}
                    </div>
                )}
                {attachments}
                <div className="ui-message-row">
                    {children && <div className="ui-message-text">{children}</div>}
                    {actions && <div className="ui-message-actions">{actions}</div>}
                </div>
                {note && <small>{note}</small>}
            </div>
        </div>
    );
}

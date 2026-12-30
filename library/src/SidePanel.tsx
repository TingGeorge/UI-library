import { type HTMLAttributes, type ReactNode, useEffect, useRef } from "react";
import { Button } from "./Button";
import { Dialog } from "./Floating";
import { Icon } from "./Icon";
import { Leaving } from "./Leaving";
import { useFollowEnd } from "./useFollowEnd";
import { useWords } from "./words";

type SidePanelProps = Omit<HTMLAttributes<HTMLElement>, "title" | "content"> & {
    title: string;
    note?: ReactNode;
    /** Buttons that act on what is shown, next to the close button. */
    actions?: ReactNode;
    isOpen: boolean;
    onClose: () => void;
    /** Set when there is no room beside the page. It then covers the page. */
    isOverlay: boolean;
    children: ReactNode;
    /** Stays at the bottom while the rest scrolls, for example a message box. */
    footer?: ReactNode;
    /** Stays at the end while something is added there, such as new messages. */
    isFollowingEnd?: boolean;
};

/** Stays beside the page, so both can be used at the same time. Put it last in a flex row. */
export function SidePanel({
    title,
    note,
    actions,
    isOpen,
    onClose,
    isOverlay,
    children,
    footer,
    isFollowingEnd = false,
    className = "",
    ...props
}: SidePanelProps) {
    const words = useWords();
    const { scrollRef, contentRef } = useFollowEnd(isFollowingEnd && isOpen);
    const panelRef = useFocusReturn(isOpen && !isOverlay, title);
    const content = (
        <>
            <header className="ui-side-panel-top">
                <h2>{title}</h2>
                {note && <span>{note}</span>}
                <div className="ui-side-panel-tools">
                    {actions}
                    <Button icon={<Icon name="close" />} aria-label={words.close} onClick={onClose} />
                </div>
            </header>
            <div ref={scrollRef} className="ui-side-panel-body">
                <div ref={contentRef}>{children}</div>
            </div>
            {footer && <div className="ui-side-panel-bottom">{footer}</div>}
        </>
    );

    if (isOverlay) {
        return (
            <Dialog
                {...props}
                className={`ui-side-panel-dialog ${className}`}
                aria-label={title}
                isOpen={isOpen}
                onClose={onClose}
            >
                {content}
            </Dialog>
        );
    }
    return (
        <Leaving>
            {isOpen && (
                <aside {...props} ref={panelRef} className={`ui-side-panel ${className}`} aria-label={title}>
                    {content}
                </aside>
            )}
        </Leaving>
    );
}

/** Gives the focus back to what opened the panel, which a dialog does by itself. */
function useFocusReturn(isOpen: boolean, title: string) {
    const panelRef = useRef<HTMLElement>(null);
    const openerRef = useRef<Element>(null);

    // Another row can be opened while the panel stays
    useEffect(() => {
        if (isOpen && !panelRef.current?.contains(document.activeElement)) {
            openerRef.current = document.activeElement;
        }
    }, [isOpen, title]);

    // As soon as it starts to leave, so the next key already reaches the page
    useEffect(() => {
        if (!isOpen) {
            return;
        }

        return () => {
            const focused = document.activeElement;
            const isFocusLost = focused === document.body || panelRef.current?.contains(focused);
            if (isFocusLost && openerRef.current instanceof HTMLElement) {
                openerRef.current.focus({ preventScroll: true });
            }
        };
    }, [isOpen]);

    return panelRef;
}

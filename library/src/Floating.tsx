import { type ComponentProps, type MouseEvent, type PointerEvent, type SyntheticEvent, useEffect, useRef } from "react";

/** The frame of a menu. The caller places it and decides when it shows. */
export function FloatingPanel({ className = "", ...props }: ComponentProps<"div">) {
    return <div className={`ui-floating ui-floating-panel ${className}`} {...props} />;
}

type DialogProps = Omit<ComponentProps<"dialog">, "open" | "onClose"> & {
    isOpen: boolean;
    onClose: () => void;
    "aria-label": string;
    /** "list" fits rows that have their own rounded background, "text" fits plain content. */
    contentKind?: "text" | "list";
    /** For a form, so a click beside it does not lose what was typed. Escape still closes it. */
    isClickOutsideIgnored?: boolean;
};

export function Dialog({
    isOpen,
    onClose,
    contentKind = "text",
    isClickOutsideIgnored = false,
    className = "",
    children,
    ...props
}: DialogProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const pressedBackdrop = useRef(false);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (isOpen) {
            dialog?.showModal();
        } else {
            dialog?.close();
        }
    }, [isOpen]);

    // React also tells this dialog when one inside it closes
    function closeOnlyThis(event: SyntheticEvent<HTMLDialogElement>) {
        if (event.target === event.currentTarget) {
            onClose();
        }
    }

    // The padding is on the inner div, so only the backdrop hits the dialog element itself
    function rememberPress(event: PointerEvent<HTMLDialogElement>) {
        pressedBackdrop.current = event.target === event.currentTarget;
    }

    // Selecting text and letting go outside must not close the dialog
    function closeFromBackdrop(event: MouseEvent<HTMLDialogElement>) {
        if (isClickOutsideIgnored) {
            return;
        }

        if (pressedBackdrop.current && event.target === event.currentTarget) {
            event.currentTarget.close();
        }
    }

    return (
        <dialog
            ref={dialogRef}
            className={`ui-floating ui-dialog ui-dialog-${contentKind} ${className}`}
            onClose={closeOnlyThis}
            onPointerDown={rememberPress}
            onClick={closeFromBackdrop}
            {...props}
        >
            <div className="ui-dialog-body">{children}</div>
        </dialog>
    );
}

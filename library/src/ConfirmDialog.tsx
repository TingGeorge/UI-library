import type { ReactNode } from "react";
import { Button } from "./Button";
import { Dialog } from "./Floating";
import { useWords } from "./words";

type ConfirmDialogProps = {
    title: string;
    note?: ReactNode;
    /** Anything else to see or fill in before the answer. */
    children?: ReactNode;
    confirmLabel: string;
    cancelLabel?: string;
    /** The look of the confirm button. */
    variant?: "danger" | "primary";
    isOpen: boolean;
    onConfirm: () => void;
    onClose: () => void;
};

/** Asks before something happens. The default look is for what cannot be undone. */
export function ConfirmDialog({
    title,
    note,
    children,
    confirmLabel,
    cancelLabel,
    variant = "danger",
    isOpen,
    onConfirm,
    onClose,
}: ConfirmDialogProps) {
    const words = useWords();

    return (
        <Dialog aria-label={title} isOpen={isOpen} onClose={onClose}>
            <div className="ui-confirm">
                <strong>{title}</strong>
                {note && <p>{note}</p>}
                {children}
                <div className="ui-confirm-actions">
                    <Button variant="outlined" onClick={onClose}>
                        {cancelLabel ?? words.cancel}
                    </Button>
                    <Button variant={variant} onClick={onConfirm}>
                        {confirmLabel}
                    </Button>
                </div>
            </div>
        </Dialog>
    );
}

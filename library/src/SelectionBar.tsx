import type { ComponentProps, ReactNode } from "react";
import { Button } from "./Button";
import { Icon } from "./Icon";
import { useWords } from "./words";

type SelectionBarProps = ComponentProps<"div"> & {
    count: number;
    onClear: () => void;
    /** Buttons that act on everything selected. */
    children: ReactNode;
};

/** Floats at the bottom of the window. Show it only while something is selected. */
export function SelectionBar({ count, onClear, className = "", children, ...props }: SelectionBarProps) {
    const words = useWords();

    return (
        <div className={`ui-selection ${className}`} role="group" aria-label={words.selectedItems} {...props}>
            <span>{words.selectedCount(count)}</span>
            {children}
            <Button
                icon={<Icon name="close" />}
                aria-label={words.clearSelection}
                tooltip={words.clearSelection}
                onClick={onClear}
            />
        </div>
    );
}

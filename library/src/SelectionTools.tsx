import { type ReactNode, type SyntheticEvent, useMemo } from "react";
import { TextPopup } from "./TextPopup";
import { useWords } from "./words";

type SelectionToolsProps = {
    /** The selected text. Give a copy, because the browser changes its own while the person drags. */
    range: Range;
    /** Buttons. An `<hr>` separates groups. */
    children: ReactNode;
};

/** Show it while text is selected. Its parent needs `position: relative`. */
export function SelectionTools({ range, children }: SelectionToolsProps) {
    const words = useWords();
    const ranges = useMemo(() => [range], [range]);

    // Pressing a button must not take the selection away
    function keepSelection(event: SyntheticEvent) {
        event.preventDefault();
    }

    return (
        <TextPopup
            ranges={ranges}
            place="above"
            className="ui-selection-tools"
            role="toolbar"
            aria-label={words.selectedText}
            onPointerDown={keepSelection}
            onMouseDown={keepSelection}
        >
            {children}
        </TextPopup>
    );
}

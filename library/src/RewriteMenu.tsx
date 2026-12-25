import { useEffect } from "react";
import { RequestField } from "./RequestField";
import { SidebarItem } from "./SidebarItem";
import { TextPopup } from "./TextPopup";
import { highlightText } from "./text-range";
import { useWords } from "./words";

type RewriteMenuProps = {
    /** The text to change, one range for each paragraph. */
    ranges: Range[];
    options: string[];
    /** Gets one of the options, or what the person wrote instead. */
    onSend: (request: string) => void;
    onClose: () => void;
    title?: string;
    placeholder?: string;
};

/** Asks what to change about the marked text. Its parent needs `position: relative`. */
export function RewriteMenu({
    ranges,
    options,
    onSend,
    onClose,
    title,
    placeholder,
}: RewriteMenuProps) {
    const words = useWords();

    useEffect(() => highlightText("selected", ranges), [ranges]);

    return (
        <TextPopup
            ranges={ranges}
            place="below"
            className="ui-rewrite-menu"
            role="dialog"
            aria-label={title ?? words.editWithAi}
            onEscape={onClose}
            onPressOutside={onClose}
        >
            <RequestField placeholder={placeholder ?? words.sayWhatToChange} onSend={onSend} isFocused />
            {options.map((option) => (
                <SidebarItem key={option} onClick={() => onSend(option)}>
                    {option}
                </SidebarItem>
            ))}
        </TextPopup>
    );
}

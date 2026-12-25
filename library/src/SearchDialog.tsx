import { type KeyboardEvent, type PointerEvent, useEffect, useId, useRef, useState } from "react";
import { Button } from "./Button";
import { Dialog } from "./Floating";
import { Icon } from "./Icon";
import { useWords } from "./words";

type SearchItem = {
    id: string;
    name: string;
    /** Grey words at the end, when the name alone is not enough to tell it apart, such as who sent it. */
    note?: string;
};

type SearchDialogProps = {
    /** What is searched, such as "Search notes". Also shows in the empty field. */
    "aria-label": string;
    isOpen: boolean;
    onClose: () => void;
    value: string;
    onChange: (value: string) => void;
    /** What fits so far, in parts such as days. Everything while nothing is typed. */
    groups: {
        title: string;
        items: SearchItem[];
    }[];
    onOpen: (id: string) => void;
};

/** Search over the whole app. Open it from a `SidebarItem` or a `Button`, so it takes no room until it is needed. */
export function SearchDialog({
    "aria-label": label,
    isOpen,
    onClose,
    value,
    onChange,
    groups,
    onOpen,
}: SearchDialogProps) {
    const words = useWords();
    const id = useId();
    const inputRef = useRef<HTMLInputElement>(null);
    const mousePoint = useRef<string>(undefined);
    const [activeIndex, setActiveIndex] = useState(0);
    const shownGroups = groups.filter(({ items }) => items.length > 0);
    const items = shownGroups.flatMap((group) => group.items);
    const active = items.at(activeIndex);

    // In the middle with the whole list. From then on the top stays, or the field would move while someone types
    useEffect(() => {
        const dialog = inputRef.current?.closest("dialog");
        if (!dialog || !isOpen) {
            return;
        }

        dialog.style.marginTop = "";
        dialog.style.marginTop = `${dialog.getBoundingClientRect().top}px`;
        inputRef.current?.focus();
        inputRef.current?.select();
        mousePoint.current = undefined;
        setActiveIndex(0);
    }, [isOpen]);

    function search(text: string) {
        onChange(text);
        setActiveIndex(0);
    }

    function open(item: SearchItem) {
        onClose();
        onOpen(item.id);
    }

    // The window opens under a resting mouse, which must not choose for the person
    function followMouse(event: PointerEvent, item: SearchItem) {
        const point = `${event.clientX} ${event.clientY}`;
        const hasMoved = mousePoint.current !== undefined && mousePoint.current !== point;
        mousePoint.current = point;
        if (hasMoved) {
            setActiveIndex(items.indexOf(item));
        }
    }

    function followKeys(event: KeyboardEvent) {
        // While Chinese or Japanese is being typed, these keys belong to the input method
        if (event.nativeEvent.isComposing || items.length === 0) {
            return;
        }

        if (event.key === "Enter" && active) {
            event.preventDefault();
            open(active);
        }

        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            const step = event.key === "ArrowDown" ? 1 : -1;
            const next = (activeIndex + step + items.length) % items.length;
            setActiveIndex(next);
            document.getElementById(`${id}-${items[next].id}`)?.scrollIntoView({ block: "nearest" });
        }
    }

    return (
        <Dialog
            className="ui-search-dialog"
            contentKind="list"
            aria-label={label}
            isOpen={isOpen}
            onClose={onClose}
        >
            <div className="ui-search-dialog-top">
                <input
                    ref={inputRef}
                    role="combobox"
                    aria-label={label}
                    aria-expanded={items.length > 0}
                    aria-controls={id}
                    aria-activedescendant={active ? `${id}-${active.id}` : undefined}
                    autoComplete="off"
                    spellCheck={false}
                    placeholder={`${label}…`}
                    value={value}
                    onChange={(event) => search(event.target.value)}
                    onKeyDown={followKeys}
                />
                <Button icon={<Icon name="close" />} aria-label={words.close} onClick={onClose} />
            </div>
            {/* Pressing a row must not take the focus from the field */}
            <div
                id={id}
                className="ui-search-dialog-list"
                role="listbox"
                aria-label={label}
                onMouseDown={(event) => event.preventDefault()}
            >
                {shownGroups.map((group) => (
                    <div key={group.title} role="group" aria-label={group.title}>
                        <h3 aria-hidden="true">{group.title}</h3>
                        {group.items.map((item) => (
                            <div
                                key={item.id}
                                id={`${id}-${item.id}`}
                                role="option"
                                aria-selected={item === active}
                                onPointerMove={(event) => followMouse(event, item)}
                                onClick={() => open(item)}
                            >
                                <span>{item.name}</span>
                                {item.note && <small>{item.note}</small>}
                            </div>
                        ))}
                    </div>
                ))}
            </div>
            {items.length === 0 && (
                <p className="ui-search-dialog-none" role="status">
                    {words.noMatches}
                </p>
            )}
        </Dialog>
    );
}

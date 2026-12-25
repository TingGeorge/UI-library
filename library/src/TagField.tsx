import { type ComponentProps, type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import { Button } from "./Button";
import { FloatingPanel } from "./Floating";
import { Icon } from "./Icon";
import { findMatches, type SearchOption } from "./search-options";
import { useWords } from "./words";

type InputProps = Omit<ComponentProps<"input">, "value" | "onChange" | "onClick" | "onKeyDown" | "onBlur" | "ref">;

type TagFieldProps = InputProps & {
    label: string;
    options: SearchOption[];
    /** The `value` of everything that is in there, in this order. */
    value: string[];
    onChange: (value: string[]) => void;
    /** Also takes what is not in the list, such as a new label or an address. It is added as it was typed. */
    isOpenToNew?: boolean;
    note?: string;
    /** Replaces the note and marks the field as wrong. */
    error?: string;
};

/** Several things in one field, such as people, labels or topics. For one of them there is `SearchSelect`. */
export function TagField({
    label,
    options,
    value,
    onChange,
    isOpenToNew = false,
    note,
    error,
    placeholder,
    className = "",
    style,
    ...props
}: TagFieldProps) {
    const words = useWords();
    const id = useId();
    const inputRef = useRef<HTMLInputElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [activeIndex, setActiveIndex] = useState(0);
    const matches = findMatches(
        options.filter((option) => !value.includes(option.value)),
        query,
    );
    const isListShown = isOpen && (matches.length > 0 || (query !== "" && !isOpenToNew));
    const active = isListShown ? matches.at(activeIndex) : undefined;
    const shownNote = error ?? note;

    useEffect(() => {
        panelRef.current?.togglePopover(isListShown);
    }, [isListShown]);

    function search(text: string) {
        setQuery(text);
        setActiveIndex(0);
        setIsOpen(true);
    }

    function add(added: string) {
        if (!value.includes(added)) {
            onChange([...value, added]);
        }
        setQuery("");
        setActiveIndex(0);
        setIsOpen(false);
    }

    function remove(removed: string) {
        onChange(value.filter((one) => one !== removed));
        inputRef.current?.focus();
    }

    function addTyped() {
        const typed = query.trim();
        if (isOpenToNew && typed) {
            add(typed);
        }
    }

    function leave() {
        addTyped();
        setQuery("");
        setIsOpen(false);
    }

    function goTo(index: number) {
        setActiveIndex(index);

        // After the list has been drawn again
        requestAnimationFrame(() => {
            document.getElementById(`${id}-${index}`)?.scrollIntoView({ block: "nearest" });
        });
    }

    function followKeys(event: KeyboardEvent) {
        // While Chinese or Japanese is being typed, these keys belong to the input method
        if (event.nativeEvent.isComposing) {
            return;
        }

        const isAdding = event.key === "Enter" || (event.key === "," && isOpenToNew);
        if (isAdding && (active || query)) {
            // Otherwise a form around it would be sent
            event.preventDefault();
            if (active) {
                add(active.value);
            } else {
                addTyped();
            }
        }

        if (event.key === "Backspace" && query === "" && value.length > 0) {
            onChange(value.slice(0, -1));
        }

        if (event.key === "Escape" && isListShown) {
            // Otherwise a dialog around it would close as well
            event.preventDefault();
            event.stopPropagation();
            setIsOpen(false);
        }

        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            const step = event.key === "ArrowDown" ? 1 : -1;
            const next = isListShown ? (activeIndex + step + matches.length) % matches.length : 0;
            setIsOpen(true);
            goTo(next);
        }
    }

    return (
        <div className={`ui-field ui-tag-field ${className}`} style={style}>
            <label htmlFor={id}>{label}</label>
            <div className="ui-tag-field-box" data-invalid={error !== undefined}>
                {value.map((chosen) => {
                    const name = options.find((option) => option.value === chosen)?.label ?? chosen;
                    return (
                        <span key={chosen} className="ui-tag-field-tag">
                            <span>{name}</span>
                            <Button
                                icon={<Icon name="close" />}
                                aria-label={words.remove(name)}
                                onClick={() => remove(chosen)}
                            />
                        </span>
                    );
                })}
                <input
                    {...props}
                    ref={inputRef}
                    id={id}
                    role="combobox"
                    aria-expanded={isListShown}
                    aria-controls={`${id}-list`}
                    aria-autocomplete="list"
                    aria-activedescendant={active ? `${id}-${activeIndex}` : undefined}
                    aria-invalid={error !== undefined}
                    aria-describedby={shownNote ? `${id}-note` : undefined}
                    autoComplete="off"
                    spellCheck={false}
                    placeholder={value.length === 0 ? placeholder : undefined}
                    value={query}
                    onChange={(event) => search(event.target.value)}
                    onClick={() => setIsOpen(true)}
                    onKeyDown={followKeys}
                    onBlur={leave}
                />
            </div>
            {shownNote && <small id={`${id}-note`}>{shownNote}</small>}

            {/* Pressing the list must not take the focus from the field, which would close it */}
            <FloatingPanel
                ref={panelRef}
                popover="manual"
                className="ui-options"
                onMouseDown={(event) => event.preventDefault()}
            >
                {matches.length === 0 && <p role="status">{words.noMatches}</p>}
                <ul id={`${id}-list`} role="listbox" aria-label={label} hidden={matches.length === 0}>
                    {matches.map((option, index) => (
                        <li
                            key={option.value}
                            id={`${id}-${index}`}
                            role="option"
                            aria-selected={false}
                            data-active={index === activeIndex}
                            onPointerMove={() => setActiveIndex(index)}
                            onClick={() => add(option.value)}
                        >
                            <span>{option.label}</span>
                            {option.note && <small>{option.note}</small>}
                        </li>
                    ))}
                </ul>
            </FloatingPanel>
        </div>
    );
}

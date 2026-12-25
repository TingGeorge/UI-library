import { type ComponentProps, type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import { FloatingPanel } from "./Floating";
import { Icon } from "./Icon";
import { findMatches, type SearchOption } from "./search-options";
import { useWords } from "./words";

type InputProps = Omit<ComponentProps<"input">, "value" | "onChange" | "onClick" | "onKeyDown" | "onBlur" | "ref">;

type SearchSelectProps = InputProps & {
    options: SearchOption[];
    value: string | undefined;
    onChange: (value: string) => void;
    "aria-label": string;
};

/** For a long list, where typing is faster than looking. For a few options there is `Select`. */
export function SearchSelect({
    options,
    value,
    onChange,
    "aria-label": name,
    className = "",
    style,
    ...props
}: SearchSelectProps) {
    const words = useWords();
    const id = useId();
    const inputRef = useRef<HTMLInputElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const [isOpen, setIsOpen] = useState(false);
    // Undefined while nothing has been typed, so the field shows what is chosen
    const [query, setQuery] = useState<string>();
    const [activeIndex, setActiveIndex] = useState(0);
    const matches = findMatches(options, query ?? "");
    const active = matches.at(activeIndex);
    const chosen = options.find((option) => option.value === value);

    useEffect(() => {
        panelRef.current?.togglePopover(isOpen);

        // After choosing, what is typed next replaces the name instead of adding to it
        if (!isOpen && document.activeElement === inputRef.current) {
            inputRef.current?.select();
        }
    }, [isOpen]);

    function open() {
        if (isOpen) {
            return;
        }

        const chosenIndex = options.findIndex((option) => option.value === value);
        setIsOpen(true);
        goTo(Math.max(chosenIndex, 0), "center");
        inputRef.current?.select();
    }

    function close() {
        setIsOpen(false);
        setQuery(undefined);
    }

    function choose(option: SearchOption) {
        onChange(option.value);
        close();
    }

    function search(text: string) {
        setQuery(text);
        setActiveIndex(0);
        setIsOpen(true);
    }

    function goTo(index: number, block: ScrollLogicalPosition) {
        setActiveIndex(index);

        // After the list has been drawn again
        requestAnimationFrame(() => {
            document.getElementById(`${id}-${index}`)?.scrollIntoView({ block });
        });
    }

    function followKeys(event: KeyboardEvent) {
        // While Chinese or Japanese is being typed, these keys belong to the input method
        if (event.nativeEvent.isComposing) {
            return;
        }

        const isArrow = event.key === "ArrowDown" || event.key === "ArrowUp";
        if (isArrow) {
            event.preventDefault();
        }

        if (!isOpen) {
            if (isArrow) {
                open();
            }
            return;
        }

        if (isArrow && matches.length > 0) {
            const step = event.key === "ArrowDown" ? 1 : -1;
            goTo((activeIndex + step + matches.length) % matches.length, "nearest");
        }

        if (event.key === "Enter") {
            // Otherwise a form around it would be sent
            event.preventDefault();
            if (active) {
                choose(active);
            }
        }

        if (event.key === "Escape") {
            // Otherwise a dialog around it would close as well
            event.preventDefault();
            event.stopPropagation();
            close();
        }
    }

    return (
        <div className={`ui-search-select ${className}`} style={style}>
            <input
                {...props}
                ref={inputRef}
                role="combobox"
                aria-label={name}
                aria-expanded={isOpen}
                aria-controls={id}
                aria-autocomplete="list"
                aria-activedescendant={isOpen && active ? `${id}-${activeIndex}` : undefined}
                autoComplete="off"
                spellCheck={false}
                value={query ?? chosen?.label ?? ""}
                onChange={(event) => search(event.target.value)}
                onClick={open}
                onKeyDown={followKeys}
                onBlur={close}
            />
            <Icon name="down" />
            {/* Pressing the list must not take the focus from the field, which would close it */}
            <FloatingPanel
                ref={panelRef}
                popover="manual"
                className="ui-options"
                onMouseDown={(event) => event.preventDefault()}
            >
                {matches.length === 0 && <p role="status">{words.noMatches}</p>}
                <ul id={id} role="listbox" aria-label={name} hidden={matches.length === 0}>
                    {matches.map((option, index) => (
                        <li
                            key={option.value}
                            id={`${id}-${index}`}
                            role="option"
                            aria-selected={option.value === value}
                            data-active={index === activeIndex}
                            onPointerMove={() => setActiveIndex(index)}
                            onClick={() => choose(option)}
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

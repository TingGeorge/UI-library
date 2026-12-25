import { type ComponentProps, type ReactNode, useId, useState } from "react";
import { Button } from "./Button";
import { FloatingPanel } from "./Floating";
import { Icon } from "./Icon";
import { Section } from "./Section";
import { SidePanel } from "./SidePanel";
import { Stack } from "./Stack";
import { useWords } from "./words";

export type Filter = {
    /** What it is about, such as "Price". */
    name: string;
    /** What it is set to, in a few words. Leave it out while it lets everything through. */
    value?: string;
    onClear: () => void;
    /** What changes it, such as a few `Checkbox` or a `RangeSlider`. */
    content: ReactNode;
};

type FiltersProps = Omit<ComponentProps<"div">, "children"> & {
    filters: Filter[];
    onClearAll: () => void;
    /**
     * "top" is a row of buttons that open and say what is chosen. "side" shows everything below each
     * other. "button" is a single one for when there is little room. It opens a panel over the page.
     */
    place: "top" | "side" | "button";
    /** The button that closes the panel, such as "Show 12 items". */
    doneLabel?: ReactNode;
};

/** The same filters fit in each place, so an app can change the place with the window. */
export function Filters({
    filters,
    onClearAll,
    place,
    doneLabel,
    className = "",
    ...props
}: FiltersProps) {
    const words = useWords();
    const [isOpen, setIsOpen] = useState(false);
    const chosenCount = filters.filter(({ value }) => value).length;
    const clearButton = chosenCount > 0 && (
        <Button className="ui-filters-clear" onClick={onClearAll}>
            {words.clearAll}
        </Button>
    );

    const list = (
        <Stack className="ui-filters-list" gap={24}>
            {filters.map(({ name, content }) => (
                <Section key={name} title={name} titleKind="heading">
                    {content}
                </Section>
            ))}
        </Stack>
    );

    return (
        <div
            className={`ui-filters ${className}`}
            role="group"
            aria-label={words.filters}
            data-place={place}
            {...props}
        >
            {place === "top" && (
                <>
                    {filters.map((filter) => (
                        <FilterButton key={filter.name} filter={filter} />
                    ))}
                    {clearButton}
                </>
            )}
            {place === "side" && (
                <>
                    {list}
                    {clearButton}
                </>
            )}
            {place === "button" && (
                <>
                    <Button variant="outlined" icon={<Icon name="sliders" />} onClick={() => setIsOpen(true)}>
                        {chosenCount > 0 ? words.filtersOn(chosenCount) : words.filters}
                    </Button>
                    <SidePanel
                        title={words.filters}
                        actions={clearButton}
                        isOpen={isOpen}
                        onClose={() => setIsOpen(false)}
                        isOverlay
                        footer={
                            <Button isWide variant="primary" onClick={() => setIsOpen(false)}>
                                {doneLabel ?? words.done}
                            </Button>
                        }
                    >
                        {list}
                    </SidePanel>
                </>
            )}
        </div>
    );
}

function FilterButton({ filter: { name, value, onClear, content } }: { filter: Filter }) {
    const words = useWords();
    const id = useId();

    return (
        <>
            <Button
                className="ui-filter-button"
                variant="outlined"
                aria-label={value ? `${name}, ${value}` : name}
                data-chosen={Boolean(value)}
                popoverTarget={id}
            >
                <span>{value || name}</span>
                <Icon name="down" />
            </Button>
            <FloatingPanel
                id={id}
                popover="auto"
                className="ui-popover ui-filter-panel"
                role="group"
                aria-label={name}
            >
                {content}
                {value && (
                    <Button className="ui-filters-clear" onClick={onClear}>
                        {words.clear}
                    </Button>
                )}
            </FloatingPanel>
        </>
    );
}

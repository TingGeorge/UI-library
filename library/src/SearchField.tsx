import type { ComponentProps } from "react";
import { Button } from "./Button";
import { Icon } from "./Icon";
import { useWords } from "./words";

type SearchFieldProps = Omit<ComponentProps<"input">, "value" | "onChange"> & {
    value: string;
    onChange: (value: string) => void;
    "aria-label": string;
};

export function SearchField({
    value,
    onChange,
    placeholder,
    className = "",
    style,
    ...props
}: SearchFieldProps) {
    const words = useWords();

    return (
        <div className={`ui-search ${className}`} style={style}>
            <Icon name="search" />
            <input
                {...props}
                placeholder={placeholder ?? words.search}
                value={value}
                onChange={(event) => onChange(event.target.value)}
            />
            {value && (
                <Button
                    icon={<Icon name="close" />}
                    aria-label={words.clearSearch}
                    onClick={() => onChange("")}
                />
            )}
        </div>
    );
}

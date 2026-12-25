import type { ComponentProps, ReactNode } from "react";
import { Button } from "./Button";
import { FileName } from "./FileName";
import { Icon } from "./Icon";
import { Thumbnail, type ThumbnailProps } from "./Thumbnail";
import { useWords } from "./words";

type FileCardProps = Omit<ComponentProps<"div">, "color" | "children"> & ThumbnailProps & {
    name: string;
    /** A second line. The card gets taller and wider with it. */
    note?: ReactNode;
    /** Whether what it opens is showing right now. */
    isOpen?: boolean;
    onOpen: () => void;
    onRemove?: () => void;
};

/** One file. It only reports the click: the app decides what opens. */
export function FileCard({
    name,
    image,
    icon,
    color,
    note,
    isOpen,
    onOpen,
    onRemove,
    className = "",
    ...props
}: FileCardProps) {
    const words = useWords();
    const isLarge = note !== undefined;

    return (
        <div
            className={`ui-file-card ${className}`}
            data-opened={isOpen}
            data-large={isLarge}
            {...props}
        >
            <button type="button" className="ui-file-card-open" aria-expanded={isOpen} onClick={onOpen}>
                <Thumbnail image={image} icon={icon} color={color} />
                <span className="ui-file-card-text">
                    <FileName name={name} />
                    {isLarge && <small>{note}</small>}
                </span>
            </button>
            {onRemove && (
                <Button icon={<Icon name="close" />} aria-label={words.remove(name)} onClick={onRemove} />
            )}
        </div>
    );
}

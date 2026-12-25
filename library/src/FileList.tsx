import type { ComponentProps } from "react";
import { FileCard } from "./FileCard";
import type { ThumbnailProps } from "./Thumbnail";

export type ListedFile = ThumbnailProps & {
    id: string;
    name: string;
};

type FileListProps = Omit<ComponentProps<"ul">, "children"> & {
    files: ListedFile[];
    onOpen: (id: string) => void;
    /** Without it the files can only be looked at. */
    onRemove?: (id: string) => void;
};

export function FileList({ files, onOpen, onRemove, className = "", ...props }: FileListProps) {
    return (
        <ul className={`ui-file-list ${className}`} {...props}>
            {files.map(({ id, name, image, icon, color }) => (
                <li key={id}>
                    <FileCard
                        name={name}
                        image={image}
                        icon={icon}
                        color={color}
                        onOpen={() => onOpen(id)}
                        onRemove={onRemove && (() => onRemove(id))}
                    />
                </li>
            ))}
        </ul>
    );
}

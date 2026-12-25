import type { ComponentProps, CSSProperties } from "react";
import { useWords } from "./words";

type WallPhoto = {
    id: string;
    name: string;
    image: string;
    /** Width divided by height. Without it the photo is cut to a square. */
    ratio?: number;
};

type PhotoWallProps = Omit<ComponentProps<"div">, "children"> & {
    photos: WallPhoto[];
    /** "large" for a page of photos, "small" for a few that belong to a text. */
    size?: "large" | "small";
    /** Leave it out for photos that are only there to look at. */
    onOpen?: (id: string) => void;
    /** While it is there, a click chooses a photo instead of opening it. */
    selectedIds?: string[];
    onSelectedIdsChange?: (ids: string[]) => void;
};

/** Photos of any shape next to each other. All in one row are equally high. */
export function PhotoWall({
    photos,
    size = "large",
    onOpen,
    selectedIds,
    onSelectedIdsChange,
    className = "",
    ...props
}: PhotoWallProps) {
    const words = useWords();

    function press(id: string) {
        if (!selectedIds) {
            onOpen?.(id);
            return;
        }

        const others = selectedIds.filter((selected) => selected !== id);
        onSelectedIdsChange?.(others.length < selectedIds.length ? others : [...selectedIds, id]);
    }

    return (
        <div className={`ui-photos ${className}`} data-size={size} {...props}>
            {photos.map(({ id, name, image, ratio = 1 }) => {
                const style = { "--ratio": ratio } as CSSProperties;

                if (!onOpen && !selectedIds) {
                    return (
                        <div key={id} style={style}>
                            <img src={image} alt={name} />
                        </div>
                    );
                }

                return (
                    <button
                        key={id}
                        type="button"
                        style={style}
                        aria-label={selectedIds ? words.select(name) : words.open(name)}
                        aria-pressed={selectedIds?.includes(id)}
                        onClick={() => press(id)}
                    >
                        <img src={image} alt="" />
                    </button>
                );
            })}
        </div>
    );
}

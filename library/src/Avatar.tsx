import type { HTMLAttributes } from "react";

type AvatarProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
    name: string;
    /** Without a picture the first letters of the name show. */
    image?: string;
    size?: "small" | "medium" | "large";
};

/** Stands for a person. A screen reader skips it, so put the name next to it. */
export function Avatar({ name, image, size = "medium", className = "", ...props }: AvatarProps) {
    const classes = `ui-avatar ${className}`;

    if (image) {
        return <img className={classes} data-size={size} src={image} alt="" {...props} />;
    }

    return (
        <span className={classes} data-size={size} aria-hidden="true" {...props}>
            {firstLetters(name, size === "small" ? 1 : 2)}
        </span>
    );
}

type AvatarGroupProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
    people: Pick<AvatarProps, "name" | "image">[];
    /** The others become a number, such as "+2". */
    max?: number;
    size?: AvatarProps["size"];
};

/** The people of one thing, next to each other. A screen reader reads all the names. */
export function AvatarGroup({ people, max = 3, size = "small", className = "", ...props }: AvatarGroupProps) {
    const names = people.map(({ name }) => name).join(", ");
    const hiddenCount = people.length - max;

    return (
        <span className={`ui-avatars ${className}`} role="img" aria-label={names} title={names} {...props}>
            {people.slice(0, max).map((person) => (
                <Avatar key={person.name} size={size} {...person} />
            ))}
            {hiddenCount > 0 && <small>+{hiddenCount}</small>}
        </span>
    );
}

function firstLetters(name: string, count: number): string {
    const words = name.trim().split(/\s+/);
    const ends = words.length > 1 ? [words[0], words[words.length - 1]] : words;
    return ends
        .slice(0, count)
        .map((word) => [...word][0] ?? "")
        .join("")
        .toUpperCase();
}

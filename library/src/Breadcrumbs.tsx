import type { ComponentProps } from "react";
import { Button } from "./Button";
import { Icon } from "./Icon";
import { useWords } from "./words";

type BreadcrumbsProps<Id> = ComponentProps<"nav"> & {
    path: {
        id: Id;
        name: string;
    }[];
    onOpen: (id: Id) => void;
};

/** The last step is where you are, so it is the page title and not a button. */
export function Breadcrumbs<Id>({ path, onOpen, className = "", ...props }: BreadcrumbsProps<Id>) {
    const words = useWords();

    return (
        <nav className={`ui-crumbs ${className}`} aria-label={words.path} {...props}>
            {path.slice(0, -1).map(({ id, name }, index) => (
                <span key={index}>
                    <Button onClick={() => onOpen(id)}>{name}</Button>
                    <Icon name="next" />
                </span>
            ))}
            <h1>{path.at(-1)?.name}</h1>
        </nav>
    );
}

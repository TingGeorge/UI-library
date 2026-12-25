import type { ComponentProps } from "react";

const TAIL_LENGTH = 9;

type FileNameProps = Omit<ComponentProps<"span">, "children"> & {
    name: string;
};

/** Shortens the middle, so the ending that tells files apart stays readable. */
export function FileName({ name, className = "", ...props }: FileNameProps) {
    return (
        <span className={`ui-file-name ${className}`} title={name} {...props}>
            <span>{name.slice(0, -TAIL_LENGTH)}</span>
            <span>{name.slice(-TAIL_LENGTH)}</span>
        </span>
    );
}

import { type ComponentProps, type ReactNode, useId } from "react";
import { Text } from "./Text";

type SectionProps = Omit<ComponentProps<"section">, "title"> & {
    title: ReactNode;
    /** "small" stays behind the content, "heading" stands out. */
    titleKind?: "small" | "heading";
    /** At the far end of the title, such as a button. */
    actions?: ReactNode;
};

/** A part of a page with a title. The distance between two of them comes from the `Stack` around them. */
export function Section({
    title,
    titleKind = "small",
    actions,
    className = "",
    children,
    ...props
}: SectionProps) {
    const titleId = useId();

    return (
        <section className={`ui-section ${className}`} aria-labelledby={titleId} {...props}>
            <header>
                <Text as="h2" kind={titleKind} id={titleId}>
                    {title}
                </Text>
                {actions}
            </header>
            {children}
        </section>
    );
}

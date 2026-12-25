import { type ComponentProps, type ReactNode, useEffect, useEffectEvent } from "react";
import { Button } from "./Button";
import { Icon } from "./Icon";
import { Text } from "./Text";
import { useWords } from "./words";

type FullViewProps = Omit<ComponentProps<"div">, "title"> & {
    title: ReactNode;
    /** The button at the left, and the Escape key. */
    onClose: () => void;
    /** At the right of the title. */
    actions?: ReactNode;
    /** Below the title, such as a wide `Progress`. */
    header?: ReactNode;
    /** Stays at the bottom, so the buttons do not move from one step to the next. */
    footer?: ReactNode;
    /** Puts what is inside in the middle of the height, for a few words. Long text starts at the top. */
    isCentered?: boolean;
    /** For example room for the Mac window controls. */
    windowControls?: ReactNode;
};

/** The whole window for one thing to do, such as to practise, to cook or to read. Show it instead of the `AppShell`. */
export function FullView({
    title,
    onClose,
    actions,
    header,
    footer,
    isCentered = false,
    windowControls,
    className = "",
    children,
    ...props
}: FullViewProps) {
    const words = useWords();
    const close = useEffectEvent(onClose);

    // A list or a dialog that is open closes first
    useEffect(() => {
        function closeOnEscape(event: KeyboardEvent) {
            const isCovered = document.querySelector("dialog[open], :popover-open");
            if (event.key === "Escape" && !event.defaultPrevented && !isCovered) {
                close();
            }
        }

        window.addEventListener("keydown", closeOnEscape);
        return () => window.removeEventListener("keydown", closeOnEscape);
    }, []);

    return (
        <div className={`ui-full ${className}`} data-centered={isCentered || undefined} {...props}>
            <header className="ui-full-top">
                <div>
                    {windowControls}
                    <Button
                        icon={<Icon name="close" />}
                        aria-label={words.close}
                        tooltip={words.close}
                        onClick={onClose}
                    />
                </div>
                <Text as="h1" kind="heading" isTruncated>
                    {title}
                </Text>
                <div>{actions}</div>
            </header>
            {header && <div className="ui-full-column">{header}</div>}
            <main className="ui-full-main">
                <div className="ui-full-column">{children}</div>
            </main>
            {footer && <footer className="ui-full-column ui-full-bottom">{footer}</footer>}
        </div>
    );
}

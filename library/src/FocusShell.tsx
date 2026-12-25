import { type ComponentProps, type ReactNode, useEffect, useRef } from "react";
import { Mist } from "./Mist";
import { Stack } from "./Stack";
import { Text } from "./Text";

type FocusShellProps = ComponentProps<"div"> & {
    /** The color of the `Mist`. Leave it out for a white window. */
    mist?: string;
    /** "side" shows more of them. In a narrow window they are always above. */
    mistPlace?: "top" | "side";
    /** More room for the colours, such as on the first screen. */
    isLarge?: boolean;
    /** On the colours, such as the icon of the app. */
    icon?: ReactNode;
    /** For example room for the Mac window controls. */
    windowControls?: ReactNode;
    /** One `FocusScreen` at a time. */
    children: ReactNode;
};

/** A window without a sidebar that only asks one thing, such as to sign in. Afterwards comes the `AppShell`. */
export function FocusShell({
    mist,
    mistPlace = "top",
    isLarge = false,
    icon,
    windowControls,
    className = "",
    children,
    ...props
}: FocusShellProps) {
    return (
        <div
            className={`ui-focus ${className}`}
            data-mist={mist ? mistPlace : "none"}
            data-large={isLarge}
            {...props}
        >
            {windowControls && <div className="ui-focus-controls">{windowControls}</div>}
            {mist && (
                <Mist color={mist} isFading={mistPlace === "top"}>
                    {icon}
                </Mist>
            )}
            <main>{children}</main>
        </div>
    );
}

type FocusScreenProps = Omit<ComponentProps<"div">, "title"> & {
    title: ReactNode;
    note?: ReactNode;
    /** Above the title, such as a `Progress` that says how far along it is. */
    header?: ReactNode;
    /** For a screen with only a few words and a button. */
    isCentered?: boolean;
    /** One button to go back on the left, and what goes on at the right. */
    footer?: ReactNode;
    children?: ReactNode;
};

/** The words and fields of one screen. Give each its own `key`, so the next one starts at its title. */
export function FocusScreen({
    title,
    note,
    header,
    isCentered = false,
    footer,
    className = "",
    children,
    ...props
}: FocusScreenProps) {
    const titleRef = useRef<HTMLDivElement>(null);

    // A screen reader starts at the title, unless a field already has the focus
    useEffect(() => {
        const screen = titleRef.current?.closest(".ui-focus-screen");
        if (!screen?.contains(document.activeElement)) {
            titleRef.current?.querySelector("h1")?.focus({ preventScroll: true });
        }
    }, []);

    return (
        <div className={`ui-focus-screen ${className}`} data-centered={isCentered} {...props}>
            <Stack gap={24}>
                {header}
                <div ref={titleRef} className="ui-focus-title">
                    <Text as="h1" kind="display" tabIndex={-1}>
                        {title}
                    </Text>
                    {note && <Text tone="muted">{note}</Text>}
                </div>
                {children}
                {footer && (
                    <Stack className="ui-focus-end" direction="row" justify="space-between">
                        {footer}
                    </Stack>
                )}
            </Stack>
        </div>
    );
}

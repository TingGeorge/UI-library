import type { ComponentProps, CSSProperties } from "react";

type MistProps = Omit<ComponentProps<"div">, "color"> & {
    /**
     * "powder" and "apricot" are mixed by hand. Any CSS colour works too, and the lighter and darker
     * shades are made from it. `var(--ui-accent)` follows the main colour of the app.
     */
    color?: string;
    /** Runs out into the white below it. */
    isFading?: boolean;
};

/** Soft colours that run into each other, for a first screen. Give it a height. What is on it stays sharp. */
export function Mist({
    color = "powder",
    isFading = false,
    className = "",
    style,
    children,
    ...props
}: MistProps) {
    const isMixed = color === "powder" || color === "apricot";
    const colorStyle = isMixed ? style : ({ "--mist": color, ...style } as CSSProperties);

    return (
        <div
            className={`ui-mist ${className}`}
            style={colorStyle}
            data-color={isMixed ? color : "own"}
            data-fading={isFading}
            {...props}
        >
            <div className="ui-mist-colors" aria-hidden="true" />
            {children}
        </div>
    );
}

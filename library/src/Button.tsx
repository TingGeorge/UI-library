import type { ComponentProps, FocusEvent, PointerEvent, ReactNode } from "react";

/** Between the button and its tooltip, the same as in the CSS. */
const TIP_GAP = 5;

/** Between the tooltip and the edge of what can be seen. */
const TIP_MARGIN = 4;

type IconOnly = {
    icon: ReactNode;
    children?: never;
    "aria-label": string;
};

type WithText = {
    icon?: ReactNode;
    children: ReactNode;
};

type ButtonProps = Omit<ComponentProps<"button">, "children"> & {
    variant?: "plain" | "outlined" | "primary" | "danger";
    /** As wide as the room it gets, for the main button of a panel or a small form. */
    isWide?: boolean;
    /** Shows after a short pause. Use it when the button is only an icon. */
    tooltip?: string;
} & (IconOnly | WithText);

export function Button({
    variant = "plain",
    icon,
    children,
    isWide = false,
    tooltip,
    className = "",
    type = "button",
    onPointerEnter,
    onFocus,
    ...props
}: ButtonProps) {
    const shape = children ? "ui-button-text" : "ui-button-icon";

    function handlePointerEnter(event: PointerEvent<HTMLButtonElement>) {
        keepTipInView(event.currentTarget);
        onPointerEnter?.(event);
    }

    function handleFocus(event: FocusEvent<HTMLButtonElement>) {
        keepTipInView(event.currentTarget);
        onFocus?.(event);
    }

    return (
        <button
            type={type}
            className={`ui-button ui-button-${variant} ${shape} ${className}`}
            data-wide={isWide || undefined}
            data-tooltip={tooltip}
            onPointerEnter={handlePointerEnter}
            onFocus={handleFocus}
            {...props}
        >
            {icon}
            {children}
        </button>
    );
}

/** The tooltip is below the middle of the button. Near an edge it moves in, or above the button. */
function keepTipInView(button: HTMLButtonElement) {
    const tip = getComputedStyle(button, "::after");
    const width = parseFloat(tip.width);
    const height = parseFloat(tip.height);

    // It does not exist without a tooltip or on a touch screen
    if (Number.isNaN(width) || Number.isNaN(height)) {
        return;
    }

    const box = button.getBoundingClientRect();
    const view = findVisibleArea(button);
    const left = box.left + (box.width - width) / 2;
    const missingLeft = Math.max(view.left - left, 0);
    const missingRight = Math.max(left + width - view.right, 0);
    const isTooLow = box.bottom + TIP_GAP + height > view.bottom;

    button.style.setProperty("--tip-shift", `${missingLeft - missingRight}px`);
    button.dataset.tipSide = isTooLow ? "above" : "below";
}

/** The window, without what a scrolling box or a panel around the button cuts off. */
function findVisibleArea(button: HTMLElement) {
    const root = document.documentElement;
    const view = { left: 0, right: root.clientWidth, bottom: root.clientHeight };

    for (let parent = button.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
        const { overflowX, position } = getComputedStyle(parent);

        if (overflowX !== "visible") {
            const box = parent.getBoundingClientRect();
            const left = box.left + parent.clientLeft;
            const bottom = box.top + parent.clientTop + parent.clientHeight;
            view.left = Math.max(view.left, left);
            view.right = Math.min(view.right, left + parent.clientWidth);
            view.bottom = Math.min(view.bottom, bottom);
        }

        // Nothing around a floating panel cuts it off
        if (position === "fixed") {
            break;
        }
    }

    return { left: view.left + TIP_MARGIN, right: view.right - TIP_MARGIN, bottom: view.bottom };
}

type ButtonGroupProps = ComponentProps<"div"> & {
    "aria-label": string;
};

/** Joins plain buttons that do one job together, such as previous and next. */
export function ButtonGroup({ className = "", ...props }: ButtonGroupProps) {
    return <div role="group" className={`ui-button-group ${className}`} {...props} />;
}

import { type ComponentProps, useEffect, useEffectEvent, useLayoutEffect, useRef } from "react";
import { FloatingPanel } from "./Floating";
import { joinRanges } from "./text-range";

const EDGE = 16;

type TextPopupProps = Omit<ComponentProps<"div">, "popover" | "ref"> & {
    ranges: Range[];
    place: "above" | "below";
    onEscape?: () => void;
    onPressOutside?: () => void;
};

/** Floats next to a piece of text and scrolls along. Its parent needs `position: relative`. */
export function TextPopup({
    ranges,
    place,
    onEscape,
    onPressOutside,
    className = "",
    ...props
}: TextPopupProps) {
    const anchorRef = useRef<HTMLDivElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const escape = useEffectEvent(() => onEscape?.());
    const pressOutside = useEffectEvent(() => onPressOutside?.());

    useLayoutEffect(() => {
        const panel = panelRef.current;
        panel?.showPopover();
        return () => panel?.hidePopover();
    }, []);

    useLayoutEffect(() => {
        const anchor = anchorRef.current;
        const panel = panelRef.current;
        const parent = anchor?.offsetParent;
        if (!anchor || !panel || !parent) {
            return;
        }

        placeAnchor(anchor, parent, joinRanges(ranges));
        const observer = new ResizeObserver(() => {
            placeAnchor(anchor, parent, joinRanges(ranges));
            if (place === "below") {
                makeRoom(anchor, panel);
            }
        });
        observer.observe(parent);
        observer.observe(panel);
        return () => observer.disconnect();
    }, [ranges, place]);

    useEffect(() => {
        function closeOnEscape(event: KeyboardEvent) {
            if (event.key === "Escape") {
                escape();
            }
        }

        function followPress(event: PointerEvent) {
            if (!panelRef.current?.contains(event.target as Node)) {
                pressOutside();
            }
        }

        document.addEventListener("keydown", closeOnEscape);
        document.addEventListener("pointerdown", followPress);
        return () => {
            document.removeEventListener("keydown", closeOnEscape);
            document.removeEventListener("pointerdown", followPress);
        };
    }, []);

    return (
        <>
            <div ref={anchorRef} className="ui-text-anchor" data-placement={place} />
            <FloatingPanel
                ref={panelRef}
                popover="manual"
                className={`ui-text-popup ${className}`}
                data-placement={place}
                {...props}
            />
        </>
    );
}

function placeAnchor(anchor: HTMLElement, parent: Element, text: Range) {
    const box = text.getBoundingClientRect();
    const [firstLine = box] = text.getClientRects();
    const origin = parent.getBoundingClientRect();

    anchor.style.top = `${box.top - origin.top}px`;
    anchor.style.height = `${box.height}px`;
    if (anchor.dataset.placement === "above") {
        anchor.style.left = `${firstLine.left - origin.left}px`;
        anchor.style.width = `${firstLine.width}px`;
    }
}

/** Without room the browser would move the popup over the text, so this counts from the text. */
function makeRoom(anchor: HTMLElement, panel: HTMLElement) {
    const needed = anchor.getBoundingClientRect().bottom + panel.getBoundingClientRect().height;
    const overflow = needed + EDGE * 2 - innerHeight;
    if (overflow > 0) {
        findScroller(anchor).scrollBy({ top: overflow, behavior: "smooth" });
    }
}

function findScroller(element: HTMLElement): Element {
    let parent = element.parentElement;
    while (parent && !/auto|scroll/.test(getComputedStyle(parent).overflowY)) {
        parent = parent.parentElement;
    }
    return parent ?? document.documentElement;
}

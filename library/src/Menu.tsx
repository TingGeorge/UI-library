import {
    type ComponentProps,
    type KeyboardEvent,
    type PointerEvent,
    type ReactNode,
    useEffect,
    useId,
    useRef,
} from "react";
import { Button } from "./Button";
import { FloatingPanel } from "./Floating";
import { Icon } from "./Icon";
import { SidebarItem } from "./SidebarItem";

type MenuAction = {
    label: string;
    icon?: ReactNode;
    variant?: "danger";
    onClick: () => void;
};

type MenuGroup = {
    label: string;
    icon?: ReactNode;
    /** These open beside the row, and the menu stays where it is. */
    items: MenuAction[];
};

type MenuProps = Omit<ComponentProps<"button">, "aria-label" | "children"> & {
    /** The button's icon. Three dots when there is no text either. */
    icon?: ReactNode;
    /** Text on the button. Leave it out for a button that is only an icon. */
    children?: ReactNode;
    variant?: ComponentProps<typeof Button>["variant"];
    items: (MenuAction | MenuGroup)[];
    "aria-label": string;
    /** Only when the full name is too long to show, such as "More" for "More for The Long Way Back". */
    tooltip?: string;
};

/** A button with its list of actions. The arrow keys go through them. */
export function Menu({
    icon,
    items,
    "aria-label": name,
    tooltip = name,
    className = "",
    children,
    ...props
}: MenuProps) {
    const id = useId();
    const panelRef = useRef<HTMLDivElement>(null);
    const isDots = !icon && !children;

    function moveWithArrows(event: KeyboardEvent<HTMLElement>) {
        const panel = panelRef.current;
        const isUp = event.key === "ArrowUp";
        if (!panel || (!isUp && event.key !== "ArrowDown")) {
            return;
        }

        event.preventDefault();
        if (!panel.matches(":popover-open")) {
            // A click, because only then the browser knows which button the list belongs to
            event.currentTarget.click();
        }

        // From the button above the list this finds nothing, and goes to its first or last row
        const isInside = panel.contains(document.activeElement);
        const rows = listRows(isInside ? document.activeElement : panel);
        const index = rows.findIndex((row) => row === document.activeElement);
        const next = isUp ? Math.max(index, 0) - 1 : (index + 1) % rows.length;
        rows.at(next)?.focus();
    }

    return (
        <>
            <Button
                className={`${isDots ? "ui-menu-button" : ""} ${children ? "ui-menu-named" : ""} ${className}`}
                icon={isDots ? <Icon name="dots" /> : icon}
                aria-label={name}
                tooltip={children ? undefined : tooltip}
                popoverTarget={id}
                onKeyDown={moveWithArrows}
                {...props}
            >
                {children && (
                    <>
                        {children}
                        <Icon name="down" />
                    </>
                )}
            </Button>
            <FloatingPanel
                ref={panelRef}
                id={id}
                popover="auto"
                className="ui-popover ui-menu"
                onKeyDown={moveWithArrows}
            >
                {items.map((item) =>
                    "items" in item ? (
                        <Submenu key={item.label} group={item} menuId={id} />
                    ) : (
                        <ActionRow key={item.label} action={item} menuId={id} />
                    ),
                )}
            </FloatingPanel>
        </>
    );
}

function ActionRow({ action, menuId }: { action: MenuAction; menuId: string }) {
    // Closes first, because the action may take this row out of the list
    function choose() {
        document.getElementById(menuId)?.hidePopover();
        action.onClick();
    }

    return (
        <SidebarItem
            className={action.variant === "danger" ? "ui-menu-danger" : ""}
            icon={action.icon}
            onClick={choose}
        >
            {action.label}
        </SidebarItem>
    );
}

const OPEN_DELAY = 100;
// Long enough to cross the corner of another row on the way to the list
const CLOSE_DELAY = 300;

function Submenu({ group, menuId }: { group: MenuGroup; menuId: string }) {
    const id = useId();
    const panelRef = useRef<HTMLDivElement>(null);
    const rowRef = useRef<HTMLButtonElement>(null);
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

    useEffect(() => () => clearTimeout(timer.current), []);

    // A finger has no hover, so there only a tap opens it
    function followMouse(event: PointerEvent, isInside: boolean) {
        if (event.pointerType !== "mouse") {
            return;
        }

        clearTimeout(timer.current);
        timer.current = setTimeout(() => showPanel(isInside), isInside ? OPEN_DELAY : CLOSE_DELAY);
    }

    function showPanel(isShown: boolean) {
        const isMenuOpen = document.getElementById(menuId)?.matches(":popover-open");
        if (isShown && isMenuOpen) {
            panelRef.current?.showPopover();
        } else {
            panelRef.current?.hidePopover();
        }
    }

    function openWithArrows(event: KeyboardEvent) {
        const isInside = panelRef.current?.contains(document.activeElement);
        if (event.key === "ArrowRight" && !isInside) {
            showPanel(true);
            listRows(panelRef.current)[0]?.focus();
        }
        if (event.key === "ArrowLeft" && isInside) {
            showPanel(false);
            rowRef.current?.focus();
        }
    }

    return (
        <div
            className="ui-submenu"
            onKeyDown={openWithArrows}
            onPointerEnter={(event) => followMouse(event, true)}
            onPointerLeave={(event) => followMouse(event, false)}
        >
            <SidebarItem ref={rowRef} icon={group.icon} popoverTarget={id} popoverTargetAction="show">
                {group.label}
            </SidebarItem>
            <FloatingPanel ref={panelRef} id={id} popover="auto" className="ui-submenu-panel">
                {group.items.map((item) => (
                    <ActionRow key={item.label} action={item} menuId={menuId} />
                ))}
            </FloatingPanel>
        </div>
    );
}

/** The rows of the list that `element` is in, without those of a list beside it. */
function listRows(element: Element | null): HTMLElement[] {
    const list = element?.closest("[popover]");
    const buttons = [...(list?.querySelectorAll("button") ?? [])];
    return buttons.filter((button) => button.closest("[popover]") === list);
}

import {
    type ComponentProps,
    type KeyboardEvent,
    type MouseEvent,
    type ReactNode,
    useEffectEvent,
    useId,
    useLayoutEffect,
    useRef,
    useState,
} from "react";
import { Button } from "./Button";
import { Icon } from "./Icon";
import { useWords } from "./words";

// Keep in step with the media query in components.css
const NARROW = "(max-width: 800px)";

type AppShellProps = Omit<ComponentProps<"div">, "onKeyDown"> & {
    sidebar: ReactNode;
    header: ReactNode;
    children: ReactNode;
    /** Stays below every page, for example a player. For a message box use the `footer` of a `Pane`. */
    footer?: ReactNode;
    isSidebarOpen: boolean;
    onSidebarOpenChange: (open: boolean) => void;
    /**
     * Adds a back button in front of the header, such as from an open message to the list. On a narrow
     * window it takes the place of the sidebar button.
     */
    onBack?: () => void;
    /** Shown before the sidebar button, for example room for the Mac window controls. */
    windowControls?: ReactNode;
};

/** Grey rail, sidebar and white panel. On a narrow window the sidebar covers the page until something in it is chosen. */
export function AppShell({
    sidebar,
    header,
    children,
    footer,
    isSidebarOpen,
    onSidebarOpenChange,
    onBack,
    windowControls,
    className = "",
    ...props
}: AppShellProps) {
    const words = useWords();
    const sidebarId = useId();
    const sidebarRef = useRef<HTMLElement>(null);
    const toggleRef = useRef<HTMLButtonElement>(null);
    const [isNarrow, setIsNarrow] = useState(() => matchMedia(NARROW).matches);
    const isCovered = isNarrow && isSidebarOpen;
    const changeSidebar = useEffectEvent(onSidebarOpenChange);

    useLayoutEffect(() => {
        const query = matchMedia(NARROW);
        if (query.matches) {
            changeSidebar(false);
        }

        function followWidth() {
            setIsNarrow(query.matches);
            changeSidebar(!query.matches);
        }

        query.addEventListener("change", followWidth);
        return () => query.removeEventListener("change", followWidth);
    }, []);

    function closeOnEscape(event: KeyboardEvent) {
        if (event.key === "Escape" && isCovered) {
            uncoverPage();
        }
    }

    // On a narrow window the sidebar is in the way of what was just chosen in it
    function closeAfterChoice({ target }: MouseEvent) {
        const isChoice = target instanceof Element && target.closest(".ui-sidebar-item:not(.ui-floating *)");
        if (isCovered && isChoice) {
            uncoverPage();
        }
    }

    // What is hidden cannot keep the focus. Without this the keyboard would start at the top again
    function uncoverPage() {
        if (sidebarRef.current?.contains(document.activeElement)) {
            toggleRef.current?.focus();
        }
        onSidebarOpenChange(false);
    }

    const backButton = onBack && (
        <Button
            className="ui-shell-back"
            icon={<Icon name="previous" />}
            aria-label={words.back}
            tooltip={words.back}
            onClick={onBack}
        />
    );
    const isBackInstead = isNarrow && onBack !== undefined;

    return (
        <div
            {...props}
            className={`ui-shell ${className}`}
            data-sidebar={isSidebarOpen ? "open" : "closed"}
            onKeyDown={closeOnEscape}
        >
            <div className="ui-shell-tools">
                {windowControls}
                {isBackInstead && backButton}
                <Button
                    ref={toggleRef}
                    hidden={isBackInstead}
                    icon={
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM9 4v16" />
                        </svg>
                    }
                    aria-label={isSidebarOpen ? words.hideSidebar : words.showSidebar}
                    aria-controls={sidebarId}
                    aria-expanded={isSidebarOpen}
                    onClick={() => onSidebarOpenChange(!isSidebarOpen)}
                />
            </div>
            <aside ref={sidebarRef} id={sidebarId} className="ui-shell-sidebar" onClick={closeAfterChoice}>
                {sidebar}
            </aside>
            {isCovered && (
                <div className="ui-shell-shade" onClick={() => onSidebarOpenChange(false)} />
            )}
            <header className="ui-shell-header" inert={isCovered}>
                {!isBackInstead && backButton}
                {header}
            </header>
            <main className="ui-shell-main" inert={isCovered}>
                {children}
            </main>
            {footer && (
                <footer className="ui-shell-footer" inert={isCovered}>
                    {footer}
                </footer>
            )}
        </div>
    );
}

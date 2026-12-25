import { useSyncExternalStore } from "react";

/** For what CSS cannot decide, such as `isOverlay`. Follows the window, for example "(max-width: 1000px)". */
export function useMediaQuery(query: string): boolean {
    return useSyncExternalStore(
        (onChange) => {
            const list = matchMedia(query);
            list.addEventListener("change", onChange);
            return () => list.removeEventListener("change", onChange);
        },
        () => matchMedia(query).matches,
    );
}

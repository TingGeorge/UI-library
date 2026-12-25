import { useSyncExternalStore } from "react";

/** The part of the address after "#", so that going back works. */
export function usePlace(): string {
    return useSyncExternalStore(
        (onChange) => {
            addEventListener("hashchange", onChange);
            return () => removeEventListener("hashchange", onChange);
        },
        () => location.hash.slice(1),
    );
}

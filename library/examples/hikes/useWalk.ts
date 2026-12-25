import { useEffect, useRef, useState } from "react";

const DURATION = 600;

/** Moves to a new place along the route instead of jumping there. */
export function useWalk(target: number): number {
    const [current, setCurrent] = useState(target);
    const currentRef = useRef(target);

    useEffect(() => {
        const start = currentRef.current;
        const isStill = matchMedia("(prefers-reduced-motion: reduce)").matches;
        const startTime = performance.now();
        let frame = requestAnimationFrame(walk);

        function walk(now: number) {
            const part = isStill ? 1 : Math.min(Math.max((now - startTime) / DURATION, 0), 1);
            const eased = 1 - (1 - part) ** 3;
            currentRef.current = start + (target - start) * eased;
            setCurrent(currentRef.current);
            if (part < 1) {
                frame = requestAnimationFrame(walk);
            }
        }

        return () => cancelAnimationFrame(frame);
    }, [target]);

    return current;
}

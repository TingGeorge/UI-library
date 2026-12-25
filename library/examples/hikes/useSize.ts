import { type RefObject, useLayoutEffect, useState } from "react";

/** Drawn in real pixels, so that text and lines keep their size when the box changes. */
export function useSize(ref: RefObject<HTMLElement | null>) {
    const [size, setSize] = useState({ width: 0, height: 0 });

    useLayoutEffect(() => {
        const box = ref.current;
        if (!box) {
            return;
        }

        const observer = new ResizeObserver(([{ contentRect }]) => {
            setSize({ width: contentRect.width, height: contentRect.height });
        });
        observer.observe(box);
        return () => observer.disconnect();
    }, [ref]);

    return size;
}

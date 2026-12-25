import { useEffect, useRef } from "react";

/** In pixels. Someone this close to the end still wants to see what comes. */
const NEAR_END = 40;

/** Keeps a scrolling box at its end while something is added there, but not while someone reads further up. */
export function useFollowEnd(isFollowing: boolean) {
    const scrollRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const box = scrollRef.current;
        const content = contentRef.current;
        if (!isFollowing || !box || !content) {
            return;
        }

        let isAtEnd = true;
        const noticeScroll = () => {
            isAtEnd = box.scrollHeight - box.scrollTop - box.clientHeight < NEAR_END;
        };

        const observer = new ResizeObserver(() => {
            if (isAtEnd) {
                box.scrollTop = box.scrollHeight;
            }
        });

        // The box also changes its height, for example when the message box grows
        observer.observe(content);
        observer.observe(box);
        box.addEventListener("scroll", noticeScroll);
        return () => {
            observer.disconnect();
            box.removeEventListener("scroll", noticeScroll);
        };
    }, [isFollowing]);

    return { scrollRef, contentRef };
}

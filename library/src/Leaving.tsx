import { type ReactNode, useEffect, useRef, useState } from "react";

/**
 * Keeps its content a moment longer after the app takes it away, so that it can leave. The styles say
 * how: while it leaves, the box around it is `inert`, so nothing in it can be pressed a second time.
 */
export function Leaving({ children }: { children: ReactNode }) {
    const boxRef = useRef<HTMLDivElement>(null);
    const isOpen = Boolean(children);
    const [content, setContent] = useState(children);

    if (isOpen && content !== children) {
        setContent(children);
    }

    const isLeaving = !isOpen && Boolean(content);

    useEffect(() => {
        if (!isLeaving) {
            return;
        }

        let isBack = false;

        async function removeAtTheEnd() {
            const parts = Array.from(boxRef.current?.children ?? []);

            // The simulated browser of a test, such as jsdom, does not have it
            const animations = parts.flatMap((part) => part.getAnimations?.() ?? []);

            // Not the other animations, because they may never end
            const transitions = animations.filter((animation) => animation instanceof CSSTransition);

            // One that is called back half way rejects, and that is fine
            await Promise.allSettled(transitions.map((transition) => transition.finished));
            if (!isBack) {
                setContent(undefined);
            }
        }

        removeAtTheEnd();
        return () => {
            isBack = true;
        };
    }, [isLeaving]);

    if (!isOpen && !isLeaving) {
        return null;
    }
    return (
        <div ref={boxRef} className="ui-leaving" inert={isLeaving}>
            {isOpen ? children : content}
        </div>
    );
}

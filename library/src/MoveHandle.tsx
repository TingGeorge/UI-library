import { type KeyboardEvent, useEffect, useEffectEvent, useRef, useState } from "react";
import { Button } from "./Button";
import { Icon } from "./Icon";
import { useWords } from "./words";

type MoveHandleProps = {
    onMove: (from: number, to: number) => void;
};

/** Goes in a row of a list. The rows change places while it is dragged, or with the arrow keys. */
export function MoveHandle({ onMove }: MoveHandleProps) {
    const words = useWords();
    const buttonRef = useRef<HTMLButtonElement>(null);
    const [isDragging, setIsDragging] = useState(false);

    function findRows() {
        const row = buttonRef.current?.closest("li");
        const rows = [...(row?.parentElement?.children ?? [])];
        return { rows, index: rows.findIndex((one) => one === row) };
    }

    // Past the middle of the next row. Otherwise rows of different heights would jump back and forth
    const followPointer = useEffectEvent(({ clientY }: PointerEvent) => {
        const { rows, index } = findRows();
        const middles = rows.map((row) => {
            const { top, height } = row.getBoundingClientRect();
            return top + height / 2;
        });
        const firstBelow = middles.findIndex((middle, other) => other < index && clientY < middle);
        const lastAbove = middles.findLastIndex((middle, other) => other > index && clientY > middle);
        const target = Math.max(firstBelow, lastAbove);
        if (target !== -1) {
            onMove(index, target);
        }
    });

    // On the window, because a row that changes places loses the pointer it had captured
    useEffect(() => {
        if (!isDragging) {
            return;
        }

        const stop = () => setIsDragging(false);
        window.addEventListener("pointermove", followPointer);
        window.addEventListener("pointerup", stop);
        window.addEventListener("pointercancel", stop);
        return () => {
            window.removeEventListener("pointermove", followPointer);
            window.removeEventListener("pointerup", stop);
            window.removeEventListener("pointercancel", stop);
        };
    }, [isDragging]);

    function moveWithArrows(event: KeyboardEvent) {
        if (event.key !== "ArrowUp" && event.key !== "ArrowDown") {
            return;
        }

        event.preventDefault();
        const { rows, index } = findRows();
        const target = event.key === "ArrowUp" ? index - 1 : index + 1;
        if (target >= 0 && target < rows.length) {
            onMove(index, target);
        }
    }

    return (
        <Button
            ref={buttonRef}
            className="ui-move"
            icon={<Icon name="grip" />}
            aria-label={words.moveRow}
            tooltip={isDragging ? undefined : words.moveRow}
            data-dragging={isDragging}
            onPointerDown={() => setIsDragging(true)}
            onKeyDown={moveWithArrows}
        />
    );
}

import {
    Children,
    type ComponentProps,
    Fragment,
    type ReactNode,
    useEffect,
    useEffectEvent,
    useRef,
    useState,
} from "react";
import { Leaving } from "./Leaving";
import { useWords } from "./words";

/** Keep this on the page all the time. Screen readers only announce what appears inside it later. */
export function ToastRegion({ className = "", children, ...props }: ComponentProps<"div">) {
    const isEmpty = Children.toArray(children).length === 0;
    const [wasEmpty, setWasEmpty] = useState(isEmpty);
    const [round, setRound] = useState(0);

    // The same message can come back while it still leaves. It is new then, so its time starts again
    if (isEmpty !== wasEmpty) {
        setWasEmpty(isEmpty);
        setRound(isEmpty ? round : round + 1);
    }

    return (
        <div className={`ui-toasts ${className}`} role="status" {...props}>
            <Leaving>{!isEmpty && <Fragment key={round}>{children}</Fragment>}</Leaving>
        </div>
    );
}

type ToastProps = Omit<ComponentProps<"div">, "children"> & {
    message: ReactNode;
    onClose: () => void;
    /** Adds the button. Without it there is only the message. */
    onAction?: () => void;
    actionLabel?: string;
    /** In milliseconds. Infinity keeps it until the app takes it away. */
    duration?: number;
};

/** Give it a new key for each message, so the time starts again. The time waits while someone is on it. */
export function Toast({
    message,
    onClose,
    onAction,
    actionLabel,
    duration = 6000,
    className = "",
    ...props
}: ToastProps) {
    const words = useWords();
    const close = useEffectEvent(onClose);
    const [isPointedAt, setIsPointedAt] = useState(false);
    const [hasKeyboardFocus, setHasKeyboardFocus] = useState(false);
    const isWaiting = isPointedAt || hasKeyboardFocus;
    const timeLeft = useRef(duration);

    useEffect(() => {
        timeLeft.current = duration;
    }, [duration]);

    useEffect(() => {
        // A timer cannot wait that long and would end at once
        if (isWaiting || duration === Infinity) {
            return;
        }

        const startedAt = performance.now();
        const timer = setTimeout(() => close(), timeLeft.current);
        return () => {
            clearTimeout(timer);
            timeLeft.current -= performance.now() - startedAt;
        };
    }, [duration, isWaiting]);

    return (
        <div
            className={`ui-toast ${className}`}
            onPointerEnter={() => setIsPointedAt(true)}
            onPointerLeave={() => setIsPointedAt(false)}
            // A click leaves the focus on the button too, and must not keep the toast
            onFocus={(event) => setHasKeyboardFocus(event.target.matches(":focus-visible"))}
            onBlur={() => setHasKeyboardFocus(false)}
            {...props}
        >
            <span>{message}</span>
            {onAction && (
                <button type="button" onClick={onAction}>
                    {actionLabel ?? words.undo}
                </button>
            )}
        </div>
    );
}

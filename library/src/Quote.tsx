import type { ComponentProps } from "react";
import { Button } from "./Button";
import { Icon } from "./Icon";
import { useWords } from "./words";

type QuoteProps = Omit<ComponentProps<"div">, "children"> & {
    text: string;
    /** Adds the button. Use it while the message is not sent yet. */
    onRemove?: () => void;
};

/** The text a question is about. Long text ends with dots. */
export function Quote({ text, onRemove, className = "", ...props }: QuoteProps) {
    const words = useWords();

    return (
        <div className={`ui-quote ${className}`} {...props}>
            <blockquote>{text}</blockquote>
            {onRemove && (
                <Button icon={<Icon name="close" />} aria-label={words.removeQuote} onClick={onRemove} />
            )}
        </div>
    );
}

import { type FormEvent, useEffect, useRef, useState } from "react";
import { Button } from "./Button";
import { Icon } from "./Icon";
import { useWords } from "./words";

type RequestFieldProps = {
    placeholder: string;
    onSend: (request: string) => void;
    isFocused?: boolean;
};

/** One line to ask for something, without a frame of its own. For inside a panel, a card or a floating list. */
export function RequestField({ placeholder, onSend, isFocused = false }: RequestFieldProps) {
    const words = useWords();
    const [text, setText] = useState("");
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isFocused) {
            inputRef.current?.focus({ preventScroll: true });
        }
    }, [isFocused]);

    function submit(event: FormEvent) {
        event.preventDefault();
        if (text.trim()) {
            onSend(text.trim());
        }
    }

    return (
        <form className="ui-request" onSubmit={submit}>
            <input
                ref={inputRef}
                aria-label={placeholder}
                placeholder={placeholder}
                value={text}
                onChange={(event) => setText(event.target.value)}
            />
            {text.trim() && <Button type="submit" icon={<Icon name="send" />} aria-label={words.send} />}
        </form>
    );
}

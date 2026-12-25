import type { ComponentProps, FormEvent, KeyboardEvent, ReactNode, Ref } from "react";
import { Button } from "./Button";
import { FileList, type ListedFile } from "./FileList";
import { Icon } from "./Icon";
import { Menu } from "./Menu";
import { Voice, type VoiceProps } from "./Voice";
import { useWords } from "./words";

type FormProps = Omit<ComponentProps<"form">, "onChange" | "onSubmit" | "onKeyDown" | "children">;

type ComposerProps = VoiceProps & FormProps & {
    value: string;
    onChange: (text: string) => void;
    placeholder: string;
    /** The field itself, for example to put the cursor in it. */
    inputRef?: Ref<HTMLTextAreaElement>;
    /** Only called when there is text or a file. Empty both afterwards. */
    onSend: () => void;

    files?: ListedFile[];
    onOpenFile?: (id: string) => void;
    onRemoveFile?: (id: string) => void;
    /** Adds the "+" button with these ways to add a file. */
    addItems?: ComponentProps<typeof Menu>["items"];
    /** Anything else for the row below the text, such as a choice of model. */
    tools?: ReactNode;

    /** Adds the microphone button. */
    onListeningChange?: (isListening: boolean) => void;
    isListening?: boolean;

    /** Work that can be paused. The button changes back to Send as soon as something is written. */
    work?: "working" | "paused";
    onWorkChange?: (work: "working" | "paused") => void;
};

export function Composer({
    value,
    onChange,
    placeholder,
    inputRef,
    onSend,
    files = [],
    onOpenFile = () => {},
    onRemoveFile,
    addItems,
    tools,
    onListeningChange,
    isListening = false,
    onSound,
    demoVoice,
    work,
    onWorkChange,
    className = "",
    ...props
}: ComposerProps) {
    const words = useWords();
    const hasContent = value.trim() !== "" || files.length > 0;
    const isOneLine = !addItems && !tools && !onListeningChange;
    const listenLabel = isListening ? words.pauseListening : words.speak;

    function send() {
        if (hasContent) {
            onListeningChange?.(false);
            onSend();
        }
    }

    function submit(event: FormEvent) {
        event.preventDefault();
        send();
    }

    function stopWithEscape(event: KeyboardEvent) {
        if (event.key === "Escape") {
            onListeningChange?.(false);
        }
    }

    function sendWithEnter(event: KeyboardEvent) {
        // Enter also picks a word in the Chinese input method
        if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault();
            send();
        }
    }

    return (
        <form
            {...props}
            className={`ui-composer ${className}`}
            data-one-line={isOneLine}
            onSubmit={submit}
            onKeyDown={stopWithEscape}
        >
            {files.length > 0 && <FileList files={files} onOpen={onOpenFile} onRemove={onRemoveFile} />}
            <textarea
                ref={inputRef}
                rows={1}
                aria-label={words.message}
                placeholder={placeholder}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                onKeyDown={sendWithEnter}
            />
            <div className="ui-composer-tools">
                {addItems && <Menu aria-label={words.addFiles} icon={<Icon name="plus" />} items={addItems} />}
                {onListeningChange && (
                    <Button
                        className={isListening ? "ui-listening" : ""}
                        icon={<Icon name={isListening ? "pause" : "mic"} />}
                        aria-label={listenLabel}
                        tooltip={listenLabel}
                        onClick={() => onListeningChange(!isListening)}
                    />
                )}
                {tools}
                {isListening && <Voice onSound={onSound} demoVoice={demoVoice} />}
                {!hasContent && work === "working" && (
                    <Button
                        className="ui-composer-pause"
                        variant="primary"
                        icon={<Icon name="stop" />}
                        aria-label={words.pause}
                        tooltip={words.pause}
                        onClick={() => onWorkChange?.("paused")}
                    />
                )}
                {!hasContent && work === "paused" && (
                    <Button variant="primary" onClick={() => onWorkChange?.("working")}>
                        {words.resume}
                    </Button>
                )}
                {(hasContent || !work) && (
                    <Button
                        type="submit"
                        variant="primary"
                        icon={<Icon name="send" />}
                        aria-label={words.send}
                        disabled={!hasContent}
                    />
                )}
            </div>
        </form>
    );
}

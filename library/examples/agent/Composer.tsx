import { type ChangeEvent, useEffect, useEffectEvent, useRef, useState } from "react";
import { type FileItem, KINDS, kindOf, SAMPLE_FILES } from "../files/data";
import { Icon } from "../../showcase/icons";
import { Composer } from "../../src";
import type { Attachment, Message, Status } from "./data";
import { createDemoVoice } from "./demo-voice";
import { describeFile } from "./parts";

const LIBRARY = SAMPLE_FILES.filter(({ kind, trashed }) => kind !== "folder" && !trashed);

// The demo does not turn speech into text, so these words come out whatever is said
const SAMPLE_WORDS = "Write a bit more about the sunset, and keep it light.".split(" ");
const WORD_MS = 380;

type TaskComposerProps = {
    placeholder: string;
    status: Status | undefined;
    onSend: (message: Message) => void;
    onPauseChange: (isPaused: boolean) => void;
    onView: (files: Attachment[], id: string) => void;
};

export function TaskComposer({ placeholder, status, onSend, onPauseChange, onView }: TaskComposerProps) {
    const [draft, setDraft] = useState("");
    const [files, setFiles] = useState<Attachment[]>([]);
    const [isListening, setIsListening] = useState(false);
    const [hasSound, setHasSound] = useState(false);
    const [demoVoice] = useState(createDemoVoice);
    const spokenWords = useRef(0);
    const uploadInput = useRef<HTMLInputElement>(null);

    // Goes on from the same word after a pause
    const addWord = useEffectEvent(() => {
        const word = SAMPLE_WORDS[spokenWords.current];
        if (!word) {
            return;
        }

        spokenWords.current += 1;
        setDraft((current) => (current.trim() ? `${current.trimEnd()} ${word}` : word));
    });

    useEffect(() => {
        if (!hasSound) {
            return;
        }

        const speech = setInterval(() => addWord(), WORD_MS);
        return () => clearInterval(speech);
    }, [hasSound]);

    function listen(next: boolean) {
        setIsListening(next);
        setHasSound(false);
    }

    function send() {
        onSend({ text: draft.trim(), files });
        setDraft("");
        setFiles([]);
        spokenWords.current = 0;
    }

    function upload(event: ChangeEvent<HTMLInputElement>) {
        const added = Array.from(event.target.files ?? [], (file): Attachment => {
            const kind = kindOf(file);
            return {
                id: crypto.randomUUID(),
                name: file.name,
                kind,
                image: kind === "image" ? URL.createObjectURL(file) : undefined,
            };
        });

        setFiles([...files, ...added]);
        // The same file can be chosen again
        event.target.value = "";
    }

    function chooseFromLibrary({ name, kind, image }: FileItem) {
        setFiles([...files, { id: crypto.randomUUID(), name, kind, image }]);
    }

    return (
        <>
            <Composer
                value={draft}
                onChange={setDraft}
                placeholder={placeholder}
                onSend={send}
                files={files.map(describeFile)}
                onOpenFile={(id) => onView(files, id)}
                onRemoveFile={(id) => setFiles(files.filter((file) => file.id !== id))}
                addItems={[
                    {
                        label: "Upload from this device",
                        icon: <Icon name="send" />,
                        onClick: () => uploadInput.current?.click(),
                    },
                    {
                        label: "Choose from Files",
                        icon: <Icon name="folder" />,
                        items: LIBRARY.map((file) => ({
                            label: file.name,
                            icon: <Icon name={KINDS[file.kind].icon} />,
                            onClick: () => chooseFromLibrary(file),
                        })),
                    },
                ]}
                isListening={isListening}
                onListeningChange={listen}
                onSound={() => setHasSound(true)}
                demoVoice={demoVoice}
                work={status === "working" || status === "paused" ? status : undefined}
                onWorkChange={(work) => onPauseChange(work === "paused")}
            />
            <input ref={uploadInput} type="file" multiple hidden onChange={upload} />
        </>
    );
}

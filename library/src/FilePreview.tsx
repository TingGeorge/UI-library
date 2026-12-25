import type { KeyboardEvent, ReactNode } from "react";
import { Button } from "./Button";
import { FileName } from "./FileName";
import { Dialog } from "./Floating";
import { Icon } from "./Icon";
import { useWords } from "./words";

type PreviewFile = {
    id: string;
    name: string;
    image?: string;
    /** Anything else to show, such as a video or a page of text. */
    content?: ReactNode;
    /** Without a picture or content there is a short notice with the icon and the note. */
    icon?: ReactNode;
    note?: string;
};

type FilePreviewProps = {
    files: PreviewFile[];
    /** Undefined closes it. */
    openId: string | undefined;
    onOpenIdChange: (id: string | undefined) => void;
    /** Buttons that act on the file, before the close button. */
    actions?: ReactNode;
};

/** A quick look over the page. Its size stays the same, so the arrows do not move between files. */
export function FilePreview({ files, openId, onOpenIdChange, actions }: FilePreviewProps) {
    const words = useWords();
    const index = files.findIndex(({ id }) => id === openId);
    const file = files[index];

    function move(step: number) {
        const next = files[index + step];
        if (next) {
            onOpenIdChange(next.id);
        }
    }

    function moveWithKeys(event: KeyboardEvent) {
        if (event.key === "ArrowLeft") {
            move(-1);
        }
        if (event.key === "ArrowRight") {
            move(1);
        }
    }

    return (
        <Dialog
            className="ui-preview"
            aria-label={file?.name ?? words.preview}
            isOpen={file !== undefined}
            onClose={() => onOpenIdChange(undefined)}
            onKeyDown={moveWithKeys}
        >
            {file && (
                <>
                    <header className="ui-preview-top">
                        <FileName name={file.name} />
                        {files.length > 1 && (
                            <div className="ui-preview-steps">
                                {/* Not disabled at the ends: a disabled button loses the keyboard focus */}
                                <Button
                                    icon={<Icon name="previous" />}
                                    aria-label={words.previous}
                                    aria-disabled={index === 0}
                                    onClick={() => move(-1)}
                                />
                                <span>
                                    {index + 1} / {files.length}
                                </span>
                                <Button
                                    icon={<Icon name="next" />}
                                    aria-label={words.next}
                                    aria-disabled={index === files.length - 1}
                                    onClick={() => move(1)}
                                />
                            </div>
                        )}
                        {actions}
                        <Button
                            icon={<Icon name="close" />}
                            aria-label={words.close}
                            onClick={() => onOpenIdChange(undefined)}
                        />
                    </header>
                    <div className="ui-preview-stage">
                        {file.content}
                        {!file.content && file.image && (
                            <img key={file.id} src={file.image} alt={file.name} />
                        )}
                        {!file.content && !file.image && (
                            <div className="ui-preview-none">
                                {file.icon}
                                {file.note && <strong>{file.note}</strong>}
                                {words.noPreview}
                            </div>
                        )}
                    </div>
                </>
            )}
        </Dialog>
    );
}

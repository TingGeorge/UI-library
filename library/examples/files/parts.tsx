import { Icon } from "../../showcase/icons";
import { type FileItem, KINDS } from "./data";

export function Thumbnail({ file }: { file: Pick<FileItem, "kind" | "image"> }) {
    const { icon, color } = KINDS[file.kind];

    if (file.image) {
        return <img className="thumbnail" src={file.image} alt="" />;
    }
    return (
        <span className="thumbnail" data-kind={file.kind} style={{ color }}>
            <Icon name={icon} />
        </span>
    );
}

export function UploadBar({ value }: { value: number }) {
    return <progress className="upload" aria-label="Upload progress" value={value} />;
}

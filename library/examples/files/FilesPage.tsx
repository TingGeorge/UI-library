import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from "react";
import { Icon, type IconName } from "../../showcase/icons";
import {
    AppShell,
    Breadcrumbs,
    Button,
    ConfirmDialog,
    Dialog,
    EmptyState,
    FileName,
    Menu,
    SearchField,
    Section,
    SegmentedControl,
    SelectionBar,
    SidebarItem,
    SidePanel,
    Table,
    TextField,
    Toast,
    ToastRegion,
    useMediaQuery,
} from "../../src";
import {
    countItems,
    type FileItem,
    formatBytes,
    formatModified,
    KINDS,
    kindOf,
    SAMPLE_FILES,
    STORAGE_LIMIT_GB,
    toGigabytes,
} from "./data";
import { Thumbnail, UploadBar } from "./parts";

type Place = "files" | "recent" | "starred" | "trash";

const PLACES: { place: Place; name: string; icon: IconName }[] = [
    { place: "files", name: "All files", icon: "folder" },
    { place: "recent", name: "Recent", icon: "clock" },
    { place: "starred", name: "Starred", icon: "star" },
    { place: "trash", name: "Trash", icon: "trash" },
];

const EMPTY_NOTES: Record<Place, { title: string; note: string }> = {
    files: { title: "This folder is empty", note: "Choose Upload at the top right to add files." },
    recent: { title: "No recent files", note: "Files you add or change show up here." },
    starred: { title: "No starred files", note: "Star a file to find it here." },
    trash: { title: "Trash is empty", note: "Deleted files wait here first." },
};

type SortKey = "name" | "modified" | "bytes";

type Sort = {
    key: SortKey;
    isDescending: boolean;
};

const COLUMNS: { key: SortKey; label: string; width?: number }[] = [
    { key: "name", label: "Name" },
    { key: "modified", label: "Modified", width: 130 },
    { key: "bytes", label: "Size", width: 100 },
];

const RECENT_COUNT = 8;
const NO_ROOM_FOR_PANEL = "(max-width: 900px)";
const UPLOAD_STEP_MS = 120;
const UPLOAD_STEP = 0.05;

export function FilesPage() {
    const [files, setFiles] = useState(SAMPLE_FILES);
    const [place, setPlace] = useState<Place>("files");
    const [folderId, setFolderId] = useState<number>();
    const [layout, setLayout] = useState<"list" | "grid">("list");
    const [sort, setSort] = useState<Sort>({ key: "name", isDescending: false });
    const [query, setQuery] = useState("");
    const [selected, setSelected] = useState<number[]>([]);
    const [openedId, setOpenedId] = useState<number>();
    const [renamingId, setRenamingId] = useState<number>();
    const [justTrashed, setJustTrashed] = useState<number[]>([]);
    const [isEmptying, setIsEmptying] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const uploadInput = useRef<HTMLInputElement>(null);
    const opensDialog = useMediaQuery(NO_ROOM_FOR_PANEL);
    const [wasDialog, setWasDialog] = useState(opensDialog);

    // A panel that was open must not jump over the page when the window gets narrow
    if (opensDialog !== wasDialog) {
        setWasDialog(opensDialog);
        setOpenedId(undefined);
    }

    const isUploading = files.some(({ uploaded }) => uploaded !== undefined);

    useEffect(() => {
        if (!isUploading) {
            return;
        }

        const timer = setInterval(() => setFiles(advanceUploads), UPLOAD_STEP_MS);
        return () => clearInterval(timer);
    }, [isUploading]);

    const path = place === "files" ? pathTo(files, folderId) : [];
    const placeName = PLACES.find((item) => item.place === place)?.name ?? "";
    const shown = sortFiles(filesIn(files, place, folderId, query), place === "recent" ? undefined : sort);
    const opened = files.find(({ id }) => id === openedId);
    const renaming = files.find(({ id }) => id === renamingId);
    const trashCount = files.filter(({ trashed }) => trashed).length;

    function go(next: Place, folder?: number) {
        setPlace(next);
        setFolderId(folder);
        setQuery("");
        setSelected([]);
        setOpenedId(undefined);
        if (matchMedia("(max-width: 800px)").matches) {
            setSidebarOpen(false);
        }
    }

    function open(id: number) {
        const file = files.find((item) => item.id === id);
        if (file?.kind === "folder" && !file.trashed) {
            go("files", id);
        } else {
            setOpenedId(id);
        }
    }

    function update(ids: number[], changes: Partial<FileItem>) {
        setFiles((current) => current.map((file) => (ids.includes(file.id) ? { ...file, ...changes } : file)));
    }

    function trash(ids: number[]) {
        update(ids, { trashed: true });
        setJustTrashed(ids);
        setSelected([]);
        setOpenedId(undefined);
    }

    function restore(ids: number[]) {
        update(ids, { trashed: false });
        setJustTrashed([]);
        setSelected([]);
        setOpenedId(undefined);
    }

    function emptyTrash() {
        setFiles(files.filter((file) => !isInTrash(files, file)));
        setSelected([]);
        setOpenedId(undefined);
        setJustTrashed([]);
        setIsEmptying(false);
    }

    function upload(event: ChangeEvent<HTMLInputElement>) {
        const firstId = Math.max(0, ...files.map(({ id }) => id)) + 1;
        const added = Array.from(event.target.files ?? [], (file, index): FileItem => {
            const kind = kindOf(file);
            return {
                id: firstId + index,
                name: file.name,
                kind,
                parent: folderId,
                bytes: file.size,
                modified: new Date(),
                starred: false,
                trashed: false,
                image: kind === "image" ? URL.createObjectURL(file) : undefined,
                uploaded: 0,
            };
        });

        setFiles([...files, ...added]);
        // The same file can be chosen again
        event.target.value = "";
    }

    function details(file: FileItem) {
        const count = files.filter(({ parent, trashed }) => parent === file.id && !trashed).length;
        return {
            modified: formatModified(file.modified),
            size: file.kind === "folder" ? countItems(count) : formatBytes(file.bytes),
        };
    }

    function toRow(file: FileItem) {
        const { modified, size } = details(file);
        const { icon, color } = KINDS[file.kind];

        return {
            id: file.id,
            name: file.name,
            image: file.image,
            icon: <Icon name={icon} />,
            color,
            note: `${modified} · ${size}`,
            cells: {
                modified: file.uploaded === undefined ? modified : <UploadBar value={file.uploaded} />,
                bytes: size,
            },
            actions: actions(file),
        };
    }

    function actions(file: FileItem) {
        if (file.trashed) {
            return <Button onClick={() => restore([file.id])}>Restore</Button>;
        }

        return (
            <>
                <Button
                    className="star"
                    icon={<Icon name="star" />}
                    aria-label="Star"
                    aria-pressed={file.starred}
                    tooltip={file.starred ? "Remove star" : "Star"}
                    onClick={() => update([file.id], { starred: !file.starred })}
                />
                <Menu
                    aria-label="More"
                    items={[
                        {
                            label: "Rename",
                            icon: <Icon name="compose" />,
                            onClick: () => setRenamingId(file.id),
                        },
                        {
                            label: "Move to trash",
                            icon: <Icon name="trash" />,
                            variant: "danger",
                            onClick: () => trash([file.id]),
                        },
                    ]}
                />
            </>
        );
    }

    return (
        <AppShell
            isSidebarOpen={sidebarOpen}
            onSidebarOpenChange={setSidebarOpen}
            windowControls={
                <div className="lights" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                </div>
            }
            sidebar={
                <>
                    {PLACES.map((item) => (
                        <SidebarItem
                            key={item.place}
                            icon={<Icon name={item.icon} />}
                            count={item.place === "trash" && trashCount > 0 ? trashCount : undefined}
                            isSelected={item.place === place && folderId === undefined}
                            onClick={() => go(item.place)}
                        >
                            {item.name}
                        </SidebarItem>
                    ))}
                    <Section title="Folders">
                        {files
                            .filter(({ kind, parent }) => kind === "folder" && parent === undefined)
                            .filter(({ trashed }) => !trashed)
                            .map(({ id, name }) => (
                                <SidebarItem
                                    key={id}
                                    icon={<Icon name="folder" />}
                                    isSelected={path.some((step) => step.id === id)}
                                    onClick={() => go("files", id)}
                                >
                                    {name}
                                </SidebarItem>
                            ))}
                    </Section>
                    <Storage files={files} />
                </>
            }
            header={
                <>
                    <Breadcrumbs
                        path={place === "files" ? path : [{ id: undefined, name: placeName }]}
                        onOpen={(id) => go("files", id)}
                    />
                    <div className="header-end">
                        <SearchField aria-label="Search files" value={query} onChange={setQuery} />
                        <SegmentedControl
                            aria-label="View"
                            options={[
                                { value: "list", label: "List" },
                                { value: "grid", label: "Grid" },
                            ]}
                            value={layout}
                            onChange={setLayout}
                        />
                        {place === "trash" && trashCount > 0 && (
                            <Button variant="outlined" onClick={() => setIsEmptying(true)}>
                                Empty
                            </Button>
                        )}
                        {place === "files" && (
                            <Button
                                variant="primary"
                                icon={<Icon name="send" />}
                                onClick={() => uploadInput.current?.click()}
                            >
                                Upload
                            </Button>
                        )}
                        <input ref={uploadInput} type="file" multiple hidden onChange={upload} />
                    </div>
                </>
            }
        >
            <div className="files">
                <div className="files-main">
                    {shown.length === 0 && (
                        <EmptyState
                            icon={<Icon name={query ? "search" : "folder"} />}
                            title={query ? `No results for “${query}”` : EMPTY_NOTES[place].title}
                            note={query ? "Try another word." : EMPTY_NOTES[place].note}
                        />
                    )}
                    {shown.length > 0 && layout === "list" && (
                        <Table
                            columns={COLUMNS}
                            rows={shown.map(toRow)}
                            sort={sort}
                            onSortChange={setSort}
                            selectedIds={selected}
                            onSelectedIdsChange={setSelected}
                            openId={openedId}
                            onOpen={open}
                        />
                    )}
                    {shown.length > 0 && layout === "grid" && (
                        <ul className="grid">
                            {shown.map((file) => (
                                <li key={file.id} data-opened={file.id === openedId}>
                                    <button type="button" className="open" onClick={() => open(file.id)}>
                                        <Thumbnail file={file} />
                                    </button>
                                    <div>
                                        <span>
                                            <FileName name={file.name} />
                                            {file.uploaded === undefined ? (
                                                <small>{details(file).size}</small>
                                            ) : (
                                                <UploadBar value={file.uploaded} />
                                            )}
                                        </span>
                                        {actions(file)}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
                <SidePanel
                    title={opened?.name ?? "File details"}
                    actions={opened && actions(opened)}
                    isOpen={opened !== undefined}
                    onClose={() => setOpenedId(undefined)}
                    isOverlay={opensDialog}
                >
                    {opened && <FileDetails file={opened} {...details(opened)} />}
                </SidePanel>
            </div>

            {selected.length > 0 && layout === "list" && (
                <SelectionBar count={selected.length} onClear={() => setSelected([])}>
                    {place === "trash" ? (
                        <Button onClick={() => restore(selected)}>Restore</Button>
                    ) : (
                        <>
                            <Button
                                icon={<Icon name="star" />}
                                onClick={() => {
                                    update(selected, { starred: true });
                                    setSelected([]);
                                }}
                            >
                                Star
                            </Button>
                            <Button icon={<Icon name="trash" />} onClick={() => trash(selected)}>
                                Move to trash
                            </Button>
                        </>
                    )}
                </SelectionBar>
            )}

            <Dialog aria-label="Rename" isOpen={renaming !== undefined} onClose={() => setRenamingId(undefined)}>
                {renaming && (
                    <RenameForm
                        key={renaming.id}
                        name={renaming.name}
                        onCancel={() => setRenamingId(undefined)}
                        onSave={(name) => {
                            update([renaming.id], { name });
                            setRenamingId(undefined);
                        }}
                    />
                )}
            </Dialog>

            <ConfirmDialog
                title="Empty trash?"
                note={`${countItems(trashCount)} will be deleted for good. This can't be undone.`}
                confirmLabel="Empty"
                isOpen={isEmptying}
                onConfirm={emptyTrash}
                onClose={() => setIsEmptying(false)}
            />

            <ToastRegion>
                {justTrashed.length > 0 && (
                    <Toast
                        key={justTrashed.join()}
                        message={trashedMessage(files, justTrashed)}
                        onAction={() => restore(justTrashed)}
                        onClose={() => setJustTrashed([])}
                    />
                )}
            </ToastRegion>
        </AppShell>
    );
}

type FileDetailsProps = {
    file: FileItem;
    modified: string;
    size: string;
};

function FileDetails({ file, modified, size }: FileDetailsProps) {
    return (
        <div className="details">
            <Thumbnail file={file} />
            <dl>
                <dt>Name</dt>
                <dd>{file.name}</dd>
                <dt>Kind</dt>
                <dd>{KINDS[file.kind].name}</dd>
                <dt>Size</dt>
                <dd>{size}</dd>
                <dt>Modified</dt>
                <dd>{modified}</dd>
            </dl>
        </div>
    );
}

type RenameFormProps = {
    name: string;
    onCancel: () => void;
    onSave: (name: string) => void;
};

function RenameForm({ name, onCancel, onSave }: RenameFormProps) {
    const [draft, setDraft] = useState(name);
    const isBlank = draft.trim() === "";

    function submit(event: FormEvent) {
        event.preventDefault();
        if (!isBlank) {
            onSave(draft.trim());
        }
    }

    return (
        <form className="rename" onSubmit={submit}>
            <TextField
                label="Name"
                value={draft}
                error={isBlank ? "Enter a name." : undefined}
                onChange={setDraft}
            />
            <div>
                <Button variant="outlined" onClick={onCancel}>
                    Cancel
                </Button>
                <Button type="submit" variant="primary" disabled={isBlank}>
                    Save
                </Button>
            </div>
        </form>
    );
}

function Storage({ files }: { files: FileItem[] }) {
    const used = toGigabytes(files.reduce((sum, { bytes }) => sum + bytes, 0));

    return (
        <div className="storage">
            <progress aria-label="Storage used" value={used} max={STORAGE_LIMIT_GB} />
            {used} GB of {STORAGE_LIMIT_GB} GB used
        </div>
    );
}

function advanceUploads(files: FileItem[]): FileItem[] {
    return files.map((file) => {
        if (file.uploaded === undefined) {
            return file;
        }

        const uploaded = file.uploaded + UPLOAD_STEP;
        return { ...file, uploaded: uploaded >= 1 ? undefined : uploaded };
    });
}

function isInTrash(files: FileItem[], file: FileItem): boolean {
    const folder = files.find(({ id }) => id === file.parent);
    return file.trashed || (folder !== undefined && isInTrash(files, folder));
}

function filesIn(files: FileItem[], place: Place, folderId: number | undefined, query: string): FileItem[] {
    if (place === "trash") {
        return files.filter(({ name, trashed }) => trashed && matches(name, query));
    }

    const kept = files.filter((file) => !isInTrash(files, file) && matches(file.name, query));
    if (place === "starred") {
        return kept.filter(({ starred }) => starred);
    }
    if (place === "recent") {
        return kept
            .filter(({ kind }) => kind !== "folder")
            .toSorted((a, b) => b.modified.getTime() - a.modified.getTime())
            .slice(0, RECENT_COUNT);
    }

    // A search looks through every folder
    return query ? kept : kept.filter(({ parent }) => parent === folderId);
}

function matches(name: string, query: string): boolean {
    return name.toLowerCase().includes(query.trim().toLowerCase());
}

/** Folders stay on top. Without a sort the order is kept. */
function sortFiles(files: FileItem[], sort: Sort | undefined): FileItem[] {
    if (!sort) {
        return files;
    }

    const direction = sort.isDescending ? -1 : 1;
    return files.toSorted((a, b) => {
        const byFolder = Number(b.kind === "folder") - Number(a.kind === "folder");
        return byFolder || compare(a, b, sort.key) * direction;
    });
}

function compare(a: FileItem, b: FileItem, key: Sort["key"]): number {
    if (key === "name") {
        return a.name.localeCompare(b.name, "en", { numeric: true });
    }
    return Number(a[key]) - Number(b[key]);
}

function pathTo(files: FileItem[], id: number | undefined): { id: number | undefined; name: string }[] {
    const folder = files.find((file) => file.id === id);
    if (!folder) {
        return [{ id: undefined, name: "All files" }];
    }
    return [...pathTo(files, folder.parent), { id, name: folder.name }];
}

function trashedMessage(files: FileItem[], ids: number[]): string {
    if (ids.length > 1) {
        return `Moved ${countItems(ids.length)} to trash`;
    }
    return `Moved “${files.find(({ id }) => id === ids[0])?.name}” to trash`;
}

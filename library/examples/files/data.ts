import type { IconName } from "../../showcase/icons";
import coast from "./images/coast.jpg";
import documentShot from "./images/document.jpg";
import home from "./images/home.jpg";

export type Kind = "folder" | "image" | "document" | "sheet" | "video" | "other";

export type FileItem = {
    id: number;
    name: string;
    kind: Kind;
    /** The folder it is in. Undefined is the top level. */
    parent: number | undefined;
    bytes: number;
    modified: Date;
    starred: boolean;
    trashed: boolean;
    image?: string;
    /** Part of the upload that is finished, from 0 to 1. Undefined once it is done. */
    uploaded?: number;
};

export const KINDS: Record<Kind, { name: string; icon: IconName; color: string }> = {
    folder: { name: "Folder", icon: "folder", color: "#696b71" },
    image: { name: "Image", icon: "image", color: "#42a28d" },
    document: { name: "Document", icon: "file", color: "#5992db" },
    sheet: { name: "Spreadsheet", icon: "table", color: "#6aa84f" },
    video: { name: "Video", icon: "play", color: "#9672cf" },
    other: { name: "File", icon: "file", color: "#696b71" },
};

const KB = 1024;
const MB = 1024 * KB;
const GB = 1024 * MB;

export const STORAGE_LIMIT_GB = 15;

function daysAgo(days: number, hour: number, minute: number): Date {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate() - days, hour, minute);
}

type Sample = Partial<FileItem> & Pick<FileItem, "id" | "name" | "kind" | "modified">;

function sample(item: Sample): FileItem {
    return { parent: undefined, bytes: 0, starred: false, trashed: false, ...item };
}

export const SAMPLE_FILES: FileItem[] = [
    sample({ id: 1, name: "Product redesign", kind: "folder", modified: daysAgo(0, 9, 42) }),
    sample({ id: 2, name: "Marketing", kind: "folder", modified: daysAgo(1, 16, 5), starred: true }),
    sample({ id: 3, name: "User interviews", kind: "folder", modified: daysAgo(4, 11, 20) }),
    sample({
        id: 4,
        name: "East coast sunset.jpg",
        kind: "image",
        modified: daysAgo(0, 10, 18),
        bytes: 4.2 * MB,
        starred: true,
        image: coast,
    }),
    sample({ id: 5, name: "Annual budget.xlsx", kind: "sheet", modified: daysAgo(0, 8, 55), bytes: 86 * KB }),
    sample({ id: 6, name: "Brand guide.pdf", kind: "document", modified: daysAgo(1, 14, 30), bytes: 2.8 * MB }),
    sample({
        id: 7,
        name: "Homepage design.png",
        kind: "image",
        modified: daysAgo(2, 17, 12),
        bytes: 1.4 * MB,
        image: home,
    }),
    sample({ id: 8, name: "Product tour.mp4", kind: "video", modified: daysAgo(6, 13, 0), bytes: 3.1 * GB }),
    sample({
        id: 9,
        name: "Notes on the cross-team plan and schedule for the second half of 2026 (final).docx",
        kind: "document",
        modified: daysAgo(9, 10, 40),
        bytes: 412 * KB,
    }),
    sample({ id: 10, name: "Design guidelines", kind: "folder", parent: 1, modified: daysAgo(0, 9, 42) }),
    sample({
        id: 11,
        name: "Document page.png",
        kind: "image",
        parent: 1,
        modified: daysAgo(1, 9, 8),
        bytes: 1.1 * MB,
        image: documentShot,
    }),
    sample({
        id: 12,
        name: "New copy.docx",
        kind: "document",
        parent: 1,
        modified: daysAgo(3, 15, 26),
        bytes: 64 * KB,
    }),
    sample({
        id: 13,
        name: "Colors and type.pdf",
        kind: "document",
        parent: 10,
        modified: daysAgo(0, 9, 42),
        bytes: 920 * KB,
    }),
    sample({
        id: 14,
        name: "Social post schedule.xlsx",
        kind: "sheet",
        parent: 2,
        modified: daysAgo(1, 16, 5),
        bytes: 48 * KB,
    }),
    sample({
        id: 15,
        name: "Campaign key visual.jpg",
        kind: "image",
        parent: 2,
        modified: daysAgo(5, 12, 0),
        bytes: 5.6 * MB,
        image: coast,
    }),
    sample({
        id: 16,
        name: "Interview guide.docx",
        kind: "document",
        parent: 3,
        modified: daysAgo(4, 11, 20),
        bytes: 38 * KB,
    }),
    sample({
        id: 17,
        name: "Old quote.pdf",
        kind: "document",
        modified: daysAgo(20, 10, 0),
        bytes: 240 * KB,
        trashed: true,
    }),
];

export function kindOf(file: File): Kind {
    if (file.type.startsWith("image/")) {
        return "image";
    }
    if (file.type.startsWith("video/")) {
        return "video";
    }
    if (/\.(xlsx?|csv|numbers)$/i.test(file.name)) {
        return "sheet";
    }
    if (/\.(pdf|docx?|txt|md|pages)$/i.test(file.name)) {
        return "document";
    }
    return "other";
}

export function toGigabytes(bytes: number): number {
    return Math.round((bytes / GB) * 10) / 10;
}

export function formatBytes(bytes: number): string {
    if (bytes >= GB) {
        return `${(bytes / GB).toFixed(1)} GB`;
    }
    if (bytes >= MB) {
        return `${(bytes / MB).toFixed(1)} MB`;
    }
    return `${Math.ceil(bytes / KB)} KB`;
}

export function countItems(count: number): string {
    return count === 1 ? "1 item" : `${count} items`;
}

export function formatModified(date: Date): string {
    const time = `${date.getHours()}:${String(date.getMinutes()).padStart(2, "0")}`;
    if (date >= daysAgo(0, 0, 0)) {
        return `Today ${time}`;
    }
    if (date >= daysAgo(1, 0, 0)) {
        return `Yesterday ${time}`;
    }
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export type Status = "todo" | "doing" | "done";

export type Priority = "high" | "normal" | "low";

export type Task = {
    id: number;
    title: string;
    project: string;
    status: Status;
    priority: Priority;
    due: Date | undefined;
    note: string;
};

export const PROJECTS = [
    { name: "Product redesign", color: "#5992db" },
    { name: "Marketing", color: "#e49950" },
    { name: "User interviews", color: "#42a28d" },
    { name: "Personal", color: "#9672cf" },
];

export const STATUSES: { value: Status; label: string }[] = [
    { value: "todo", label: "To do" },
    { value: "doing", label: "In progress" },
    { value: "done", label: "Done" },
];

export const PRIORITIES: { value: Priority; label: string }[] = [
    { value: "high", label: "High" },
    { value: "normal", label: "Normal" },
    { value: "low", label: "Low" },
];

/** Noon, so adding days never lands on the wrong date when the clocks change. */
export function daysFromToday(days: number): Date {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate() + days, 12);
}

export function daysUntil(date: Date): number {
    const dayLength = 24 * 60 * 60 * 1000;
    return Math.round((date.getTime() - daysFromToday(0).getTime()) / dayLength);
}

export const SAMPLE_TASKS: Task[] = [
    {
        id: 1,
        title: "Reply to the printer's quote",
        project: "Marketing",
        status: "todo",
        priority: "high",
        due: daysFromToday(-1),
        note: "Ask if matte paper would delay the delivery.",
    },
    {
        id: 2,
        title: "Edit the new homepage copy",
        project: "Product redesign",
        status: "doing",
        priority: "high",
        due: daysFromToday(0),
        note: "Keep the headline under eight words. The line below should say what it helps people do.",
    },
    {
        id: 3,
        title: "Send interview invitations",
        project: "User interviews",
        status: "done",
        priority: "normal",
        due: daysFromToday(0),
        note: "",
    },
    {
        id: 4,
        title: "Check error messages in sign-up",
        project: "Product redesign",
        status: "todo",
        priority: "normal",
        due: daysFromToday(0),
        note: "",
    },
    {
        id: 5,
        title: "Buy gas canisters for camping",
        project: "Personal",
        status: "todo",
        priority: "low",
        due: daysFromToday(0),
        note: "",
    },
    {
        id: 6,
        title: "Prepare the interview guide",
        project: "User interviews",
        status: "doing",
        priority: "normal",
        due: daysFromToday(1),
        note: "Ask how they do it today first, then what gets in the way.",
    },
    {
        id: 7,
        title: "Pick photos for social posts",
        project: "Marketing",
        status: "todo",
        priority: "normal",
        due: daysFromToday(1),
        note: "",
    },
    {
        id: 8,
        title: "Replace every icon on the old settings page with the new outline set and check the contrast",
        project: "Product redesign",
        status: "todo",
        priority: "low",
        due: daysFromToday(4),
        note: "",
    },
    {
        id: 9,
        title: "Book the dentist",
        project: "Personal",
        status: "todo",
        priority: "normal",
        due: undefined,
        note: "",
    },
    {
        id: 10,
        title: "Update the team's brand colors",
        project: "Marketing",
        status: "done",
        priority: "normal",
        due: daysFromToday(-1),
        note: "",
    },
];

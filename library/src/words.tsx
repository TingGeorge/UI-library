import { createContext, type ReactNode, use, useMemo } from "react";

/** Everything the components say by themselves, also what only a screen reader hears. */
const ENGLISH = {
    /** For the names of months and the order of a date. */
    locale: "en-US",
    /** Starts with Sunday. */
    weekdays: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
    yesterday: "Yesterday",
    today: "Today",
    tomorrow: "Tomorrow",
    pickDate: "Pick a date",
    clearDate: "Clear date",
    previousMonth: "Previous month",
    nextMonth: "Next month",

    back: "Back",
    close: "Close",
    cancel: "Cancel",
    undo: "Undo",
    previous: "Previous",
    next: "Next",
    open: (name: string) => `Open ${name}`,
    remove: (name: string) => `Remove ${name}`,
    showSidebar: "Show sidebar",
    hideSidebar: "Hide sidebar",
    path: "Path",
    loading: "Loading",
    isNew: "New",

    lowest: (name: string) => `${name}, lowest`,
    highest: (name: string) => `${name}, highest`,
    less: "Less",
    more: "More",
    search: "Search",
    clearSearch: "Clear search",
    noMatches: "No matches",
    actions: "Actions",
    selectAll: "Select all",
    moveRow: "Drag, or use ↑ and ↓",
    select: (name: string) => `Select “${name}”`,
    selectedItems: "Selected items",
    selectedCount: (count: number) => `${count} selected`,
    clearSelection: "Clear selection",

    filters: "Filters",
    filtersOn: (count: number) => `Filters, ${count} on`,
    clear: "Clear",
    clearAll: "Clear all",
    done: "Done",

    stars: (value: number) => `${value} out of 5 stars`,
    /** For 1 star up to 5. */
    starNames: ["Bad", "Not great", "Fine", "Good", "Great"],
    chooseStars: "Choose the stars",
    reviewCount: (count: number) => `${count} ${count === 1 ? "review" : "reviews"}`,

    message: "Message",
    send: "Send",
    addFiles: "Add files",
    speak: "Speak",
    pauseListening: "Pause listening",
    pause: "Pause",
    resume: "Resume",
    allowMicrophone: "Allow the microphone…",
    listening: "Listening",
    noMicrophone: "No microphone access",
    demoSound: "Demo sound",

    preview: "Preview",
    noPreview: "This kind of file can't be shown here",
    removeQuote: "Remove quote",

    ownAnswer: "Your own answer",
    writeOwnAnswer: "Or write your own…",
    reply: "Reply",
    steps: "Steps",
    completedSteps: (count: number) => `Completed ${count} ${count === 1 ? "step" : "steps"}`,
    skipped: "Skipped",

    summary: "Summary",
    update: "Update",
    sources: "Sources",
    source: (number: number, title: string) => `Source ${number}, ${title}`,
    sourceCount: (count: number) => `${count} ${count === 1 ? "source" : "sources"}`,

    selectedText: "Selected text",
    editWithAi: "Edit with AI",
    sayWhatToChange: "Say what to change…",
    changeFurther: "Change it further…",
    writing: "Writing…",
    nothingToChange: "Nothing to change here.",
    stop: "Stop",
    discard: "Discard",
    replace: "Replace",
};

export type Words = typeof ENGLISH;

const WordsContext = createContext(ENGLISH);

type WordsProviderProps = {
    /** Only the ones to change. */
    words: Partial<Words>;
    children: ReactNode;
};

/** Around the whole app it changes the language, around one component only the words in there. */
export function WordsProvider({ words, children }: WordsProviderProps) {
    const outer = useWords();
    const all = useMemo(() => ({ ...outer, ...words }), [outer, words]);
    return <WordsContext value={all}>{children}</WordsContext>;
}

export function useWords(): Words {
    return use(WordsContext);
}

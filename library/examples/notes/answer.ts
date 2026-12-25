import type { Note } from "./data";
import { listBlocks } from "./passage";
import { splitSentences } from "./rewrite";

export type Source = {
    noteId: number;
    text: string;
};

export type Answer = {
    /** "[1]" points to the first source. */
    paragraphs: string[];
    sources: Source[];
};

export const SUGGESTIONS = [
    "Why do sellers give up?",
    "What did Mei say about photos?",
    "What is left to do before the hike?",
];

const WRITTEN: Record<string, Answer> = {
    "Why do sellers give up?": {
        paragraphs: [
            "Mostly because of the description. Jonas closed the app at the empty box [1], and he did not know which details matter to a buyer [2].",
            "Mei does finish, but she rewrites the text four or five times and still feels unsure [3].",
        ],
        sources: [
            { noteId: 3, text: "The empty description box was the moment he closed the app." },
            { noteId: 3, text: "He did not know which details a buyer would care about." },
            {
                noteId: 2,
                text: "She rewrites the description four or five times and still feels unsure about it.",
            },
        ],
    },
    "What did Mei say about photos?": {
        paragraphs: [
            "Daylight made the difference. The chair by the window sold in two days [1], and a similar one with a dark photo took three weeks [2]. Now she takes all her pictures on the balcony [3].",
        ],
        sources: [
            { noteId: 2, text: "The chair by the window sold in two days." },
            { noteId: 2, text: "A similar chair with a dark photo took three weeks." },
            { noteId: 2, text: "She now carries everything to the balcony before taking pictures." },
        ],
    },
    "What is left to do before the hike?": {
        paragraphs: [
            "Three things: buy a new water bottle [1], download the offline map [2] and ask Lin for the second pair of poles [3].",
        ],
        sources: [
            { noteId: 4, text: "Buy a new water bottle, the old one leaks." },
            { noteId: 4, text: "Download the offline map." },
            { noteId: 4, text: "Ask Lin to bring the second pair of poles." },
        ],
    },
};

const MOST_SOURCES = 3;
const COMMON_WORDS = new Set(
    "about after also because before could does from have into just know like more most much need only over people said should some tell than that their them then there these they this what when where which while will with would your".split(
        " ",
    ),
);

/** Stands in for the model. Other questions get a real word search through the notes. */
export function answer(question: string, quote: string | undefined, notes: Note[]): Answer {
    const written = WRITTEN[question];
    if (written && !quote) {
        return written;
    }

    const sources = search(`${question} ${quote ?? ""}`, notes, quote ? 1 : 2)
        .filter(({ text }) => !quote?.includes(text))
        .slice(0, MOST_SOURCES);
    if (sources.length === 0) {
        return { paragraphs: ["I couldn't find anything about that in your notes."], sources };
    }

    const marks = sources.map((_, index) => `[${index + 1}]`).join(" ");
    const places = sources.length === 1 ? "one place" : `${sources.length} places`;
    return { paragraphs: [`Your notes mention this in ${places}: ${marks}`], sources };
}

export function readText(note: Note): string[] {
    const { body } = new DOMParser().parseFromString(note.html, "text/html");
    return listBlocks(body).map((block) => block.textContent);
}

function search(query: string, notes: Note[], fewestWords: number): Source[] {
    const wanted = new Set(readWords(query));
    const needed = Math.min(fewestWords, wanted.size);
    const found = notes.flatMap((note) =>
        readText(note)
            .flatMap(splitSentences)
            .map((text) => ({
                noteId: note.id,
                text,
                score: new Set(readWords(text).filter((word) => wanted.has(word))).size,
            })),
    );

    return found
        .filter(({ score }) => score > 0 && score >= needed)
        .sort((a, b) => b.score - a.score);
}

function readWords(text: string): string[] {
    const words = text.toLowerCase().match(/[\p{L}\d]+/gu) ?? [];
    return words.filter((word) => word.length > 3 && !COMMON_WORDS.has(word)).map((word) => word.replace(/s$/, ""));
}

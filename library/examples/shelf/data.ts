import lookout from "../agent/images/lookout.jpg";
import trail from "../agent/images/trail.jpg";
import documentShot from "../files/images/document.jpg";
import home from "../files/images/home.jpg";
import type { IconName } from "../../showcase/icons";

export type Kind = "link" | "note" | "image";

/**
 * new: nobody read it yet. suggested: the AI read it and waits for an answer.
 * kept: the person wants it to stay in the inbox. filed: it is in a collection.
 */
export type Stage = "new" | "suggested" | "kept" | "filed";

export type Item = {
    id: number;
    title: string;
    kind: Kind;
    /** The website, or how it got here. */
    origin: string;
    added: Date;
    stage: Stage;
    image?: string;
    collection?: string;
    /** Where it could go. One is a clear suggestion, two is a question, none means the AI can't tell. */
    options: string[];
    reason: string;
    /** One line for the list. */
    summary: string;
    points: string[];
    /** Its sentence in the summary of the collection. */
    gist: string;
    tags: string[];
};

export type Collection = {
    id: string;
    name: string;
    color: string;
    /** The AI came up with it. It only exists once something is in it. */
    isIdea?: boolean;
    words: RegExp;
};

export const KINDS: Record<Kind, { name: string; icon: IconName; color: string }> = {
    link: { name: "Link", icon: "link", color: "#5992db" },
    note: { name: "Note", icon: "file", color: "#696b71" },
    image: { name: "Image", icon: "image", color: "#42a28d" },
};

export const COLLECTIONS: Collection[] = [
    { id: "selling", name: "Selling online", color: "#e49950", words: /sell|buyer|price|listing|shop/i },
    { id: "hiking", name: "Hiking", color: "#42a28d", words: /hik|trail|ridge|mountain|weather|boots/i },
    { id: "interface", name: "Interface ideas", color: "#9672cf", words: /design|interface|button|screen|layout/i },
    { id: "baking", name: "Baking", color: "#d9739a", isIdea: true, words: /bread|bak(e|ing)|dough|oven|flour/i },
];

export function daysAgo(days: number, hour: number, minute: number): Date {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate() - days, hour, minute);
}

const INBOX = { stage: "new" } as const;

function filed(collection: string): Pick<Item, "stage" | "collection" | "options" | "reason"> {
    return { stage: "filed", collection, options: [collection], reason: "" };
}

export const SAMPLE_ITEMS: Item[] = [
    {
        ...INBOX,
        id: 1,
        title: "Photos that sell: daylight beats flash",
        kind: "link",
        origin: "secondhand.example",
        added: daysAgo(0, 9, 12),
        options: ["selling"],
        reason: "It is about photos for listings, like two others there.",
        summary: "Daylight from the side shows the real color and gets more messages than flash.",
        points: [
            "Stand next to a window, with the light from the side",
            "Show any damage up close",
            "Three photos are enough",
        ],
        gist: "Light from the side shows the real color and brings more messages than flash",
        tags: ["Photos", "Listings"],
    },
    {
        ...INBOX,
        id: 2,
        title: "Sunrise from the lookout",
        kind: "image",
        origin: "Phone",
        added: daysAgo(4, 5, 52),
        image: lookout,
        options: ["hiking"],
        reason: "The photo shows the coast from above, taken on the day of your last hike.",
        summary: "The sun just above the sea, with some mist along the hills.",
        points: ["Be there before six to see it", "The mist stays low along the hills"],
        gist: "The lookout is at its best before six, with the sun just above the sea",
        tags: ["Photos", "Morning"],
    },
    {
        ...INBOX,
        id: 3,
        title: "Sourdough, second try",
        kind: "note",
        origin: "Quick note",
        added: daysAgo(1, 20, 41),
        options: ["baking"],
        reason: "Nothing you have fits, so this would start a new collection.",
        summary: "Better crust than last time. More water and a longer rest next time.",
        points: ["Rest it overnight in the fridge", "50 g more water", "Lid on for the first 20 minutes"],
        gist: "The second bread had a better crust, and wants more water and a longer rest",
        tags: ["Bread"],
    },
    {
        ...INBOX,
        id: 4,
        title: "Packing light for a one-day hike",
        kind: "link",
        origin: "trailnotes.example",
        added: daysAgo(1, 12, 30),
        options: ["hiking"],
        reason: "It is a packing list for day hikes.",
        summary: "A short list that stays under four kilos, water included.",
        points: [
            "Two liters of water in summer",
            "A thin wind jacket, even when it is warm",
            "Leave the second pair of shoes at home",
        ],
        gist: "A day pack can stay under four kilos, water included",
        tags: ["Packing"],
    },
    {
        ...INBOX,
        id: 5,
        title: "A pricing page that explains itself",
        kind: "link",
        origin: "smallscreens.example",
        added: daysAgo(2, 17, 55),
        options: ["selling", "interface"],
        reason: "It is about prices, but mostly about how the page is laid out.",
        summary: "Shows the average price nearby right next to the field where you type yours.",
        points: ["The average nearby sits next to the field", "One sentence says where the number comes from"],
        gist: "Showing the average price nearby helps people decide on theirs",
        tags: ["Prices", "Forms"],
    },
    {
        ...INBOX,
        id: 6,
        title: "Document page with quiet colors",
        kind: "image",
        origin: "Screenshot",
        added: daysAgo(2, 10, 18),
        image: documentShot,
        options: ["interface"],
        reason: "It is a screenshot of an app, like the one you saved last week.",
        summary: "One gray for everything secondary, so the text is the first thing you see.",
        points: ["Only one accent color", "Side notes are smaller, not lighter"],
        gist: "One gray for everything secondary lets the text come first",
        tags: ["Color", "Reading"],
    },
    {
        ...INBOX,
        id: 7,
        title: "ask lin about saturday",
        kind: "note",
        origin: "Quick note",
        added: daysAgo(3, 22, 9),
        options: [],
        reason: "It is too short to tell what it belongs to.",
        summary: "A reminder to ask Lin something about Saturday.",
        points: [],
        gist: "Something to ask Lin about Saturday",
        tags: [],
    },
    {
        ...filed("selling"),
        id: 11,
        title: "Interview with Mei",
        kind: "note",
        origin: "Note",
        added: daysAgo(6, 16, 20),
        summary: "Her chair sold in two days with a daylight photo. Writing is the hard part.",
        points: ["Takes all pictures on the balcony", "Rewrites the text four or five times"],
        gist: "Most people get stuck on the description, not on the photos",
        tags: ["Interviews"],
    },
    {
        ...filed("selling"),
        id: 12,
        title: "What buyers look at first",
        kind: "link",
        origin: "secondhand.example",
        added: daysAgo(8, 11, 2),
        summary: "The photo, the price, then the size. Few people read past the second line.",
        points: ["Photo, price and size, in that order", "Damage in the first line builds trust"],
        gist: "Buyers look at the photo, the price and the size, in that order",
        tags: ["Listings"],
    },
    {
        ...filed("selling"),
        id: 13,
        title: "Shipping a chair",
        kind: "note",
        origin: "Note",
        added: daysAgo(12, 15, 44),
        summary: "Costs about as much as the chair. Meeting nearby is easier.",
        points: ["Ask for the postcode first", "Offer to meet at a station"],
        gist: "Large things sell best to someone nearby, because shipping costs as much as the chair",
        tags: ["Shipping"],
    },
    {
        ...filed("hiking"),
        id: 21,
        title: "Qixing ridge",
        kind: "note",
        origin: "Note",
        added: daysAgo(4, 21, 14),
        summary: "Four hours with breaks. Be off the top before one o'clock.",
        points: ["Start at 6:30", "Cold wind on the ridge before noon"],
        gist: "Start early, because the ridge is in the fog after one o'clock",
        tags: ["Routes"],
    },
    {
        ...filed("hiking"),
        id: 22,
        title: "The way up",
        kind: "image",
        origin: "Phone",
        added: daysAgo(4, 21, 20),
        image: trail,
        summary: "Stone steps for the first hour, then a flat path through the grass.",
        points: ["Steps are slippery after rain"],
        gist: "The first hour is all stone steps, and they are slippery after rain",
        tags: ["Photos", "Routes"],
    },
    {
        ...filed("interface"),
        id: 31,
        title: "Homepage with one big picture",
        kind: "image",
        origin: "Screenshot",
        added: daysAgo(7, 14, 3),
        image: home,
        summary: "One picture, one sentence, one button. Nothing competes with it.",
        points: ["One main button", "The picture does the explaining"],
        gist: "A page is calmer with one picture, one sentence and one button",
        tags: ["Layout"],
    },
    {
        ...filed("interface"),
        id: 32,
        title: "Why small movements feel calm",
        kind: "link",
        origin: "smallscreens.example",
        added: daysAgo(10, 9, 37),
        summary: "Under 200 milliseconds and only a few pixels. People feel it without noticing.",
        points: ["Under 200 milliseconds", "Move a few pixels, not across the screen"],
        gist: "Movement works best when it is short and only a few pixels",
        tags: ["Motion"],
    },
];

/** What somebody adds by hand. The AI knows nothing about it, so a few words decide. */
export function createItem(id: number, text: string): Item {
    const isLink = /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(text);
    const [firstLine, ...otherLines] = text.split("\n");
    const origin = isLink ? text.replace(/^https?:\/\//i, "").split("/")[0] : "Quick note";
    const options = COLLECTIONS.filter(({ words }) => words.test(text)).map((collection) => collection.id);

    return {
        ...INBOX,
        id,
        title: firstLine,
        kind: isLink ? "link" : "note",
        origin,
        added: new Date(),
        options: options.slice(0, 2),
        reason: options.length > 0 ? "A few words match what is already there." : "Nothing you have looks like it.",
        summary: otherLines.join(" ").trim() || origin,
        points: [],
        gist: firstLine,
        tags: [],
    };
}

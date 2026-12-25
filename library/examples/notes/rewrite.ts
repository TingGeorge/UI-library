export type Change = "improve" | "shorter" | "fix" | "friendlier";

export const CHANGES: { id: Change; label: string }[] = [
    { id: "improve", label: "Improve writing" },
    { id: "shorter", label: "Make it shorter" },
    { id: "fix", label: "Fix spelling and grammar" },
    { id: "friendlier", label: "Make it friendlier" },
];

/** Written in advance. Every other sentence gets the simple rules further down. */
const WRITTEN: Record<string, Record<Change, string>> = {
    "I talked to six people who sell used things online, and honestly most of them gave up before they even finished there first listing.":
        {
            improve: "I talked to six people who sell used things online, and most of them gave up before they finished their first listing.",
            shorter: "Most of the six sellers I talked to never finished their first listing.",
            fix: "I talked to six people who sell used things online, and honestly most of them gave up before they even finished their first listing.",
            friendlier: "I sat down with six people who sell used things online, and most of them gave up before their first listing was even finished.",
        },
    "The main reason is basically that writing the description feels like homework.": {
        improve: "The main reason is that writing the description feels like homework.",
        shorter: "Writing the description feels like homework.",
        fix: "The main reason is basically that writing the description feels like homework.",
        friendlier: "And who can blame them? Writing the description feels like homework.",
    },
    "People really don't know what buyers want to read, so they just stop.": {
        improve: "They don't know what buyers want to read, so they stop.",
        shorter: "Unsure what buyers want to read, they stop.",
        fix: "People really don't know what buyers want to read, so they just stop.",
        friendlier: "It's hard to guess what buyers want to read, so they put it off and never come back.",
    },
    "Good photos matter way more than a long text.": {
        improve: "Good photos matter far more than a long description.",
        shorter: "Good photos beat long text.",
        fix: "Good photos matter way more than a long text.",
        friendlier: "Here's the good news: a nice photo does more than a long text ever will.",
    },
    "Mei told me that a chair with a photo in daylight sold in two days, while a similar one with a dark photo was online for three weeks.":
        {
            improve: "Mei's chair, photographed in daylight, sold in two days, while a similar one with a dark photo stayed online for three weeks.",
            shorter: "Mei's daylight photo sold a chair in two days; a dark one took three weeks.",
            fix: "Mei told me that a chair with a photo in daylight sold in two days, while a similar one with a dark photo was online for three weeks.",
            friendlier: "Mei took one chair to the window and it sold in two days. A similar one with a dark photo sat there for three weeks.",
        },
    "We could maybe let people take the photos first, and then the app writes the description for them.": {
        improve: "We could let people take the photos first, then have the app write the description for them.",
        shorter: "People take photos first, and the app writes the description.",
        fix: "We could maybe let people take the photos first, and then the app writes the description for them.",
        friendlier: "What if people only took the photos, and the app wrote the description for them?",
    },
    "They would only have to check the price and press publish.": {
        improve: "They would only need to check the price and publish.",
        shorter: "They check the price and publish.",
        fix: "They would only have to check the price and press publish.",
        friendlier: "All that's left is a quick look at the price, and it's out there.",
    },
};

const FILLER = /\b(?:really|very|just|basically|actually|honestly|quite|maybe|simply) /gi;

const MISTAKES: [RegExp, string][] = [
    [/\bteh\b/g, "the"],
    [/\brecieve/g, "receive"],
    [/\bseperate/g, "separate"],
    [/\bdefinately\b/g, "definitely"],
    [/\balot\b/g, "a lot"],
    [/\bi\b(?!\.)/g, "I"],
    [/ {2,}/g, " "],
];

const CONTRACTIONS: [RegExp, string][] = [
    [/\bdo not\b/g, "don't"],
    [/\bdid not\b/g, "didn't"],
    [/\bcannot\b/g, "can't"],
    [/\bis not\b/g, "isn't"],
    [/\bit is\b/g, "it's"],
    [/\bIt is\b/g, "It's"],
];

/** Stands in for the model. */
export function rewrite(text: string, change: Change): string {
    return splitSentences(text)
        .map((sentence) => WRITTEN[sentence]?.[change] ?? applyRules(sentence, change))
        .join(" ");
}

/** One of the labels, or the known change that comes closest to what the person wrote. */
export function understand(request: string): Change {
    const known = CHANGES.find(({ label }) => label === request);
    if (known) {
        return known.id;
    }
    if (/short|brief|trim|cut/i.test(request)) {
        return "shorter";
    }
    if (/spell|grammar|typo|fix|correct/i.test(request)) {
        return "fix";
    }
    if (/friend|warm|casual|fun/i.test(request)) {
        return "friendlier";
    }
    return "improve";
}

export function splitSentences(text: string): string[] {
    const segments = new Intl.Segmenter("en", { granularity: "sentence" }).segment(text);
    return Array.from(segments, ({ segment }) => segment.trim()).filter(Boolean);
}

function applyRules(sentence: string, change: Change): string {
    let result = replaceAll(sentence, MISTAKES);
    if (change === "improve" || change === "shorter") {
        result = result.replace(FILLER, "");
    }
    if (change === "friendlier") {
        result = replaceAll(result, CONTRACTIONS);
    }
    return result.charAt(0).toUpperCase() + result.slice(1);
}

function replaceAll(text: string, pairs: [RegExp, string][]): string {
    return pairs.reduce((result, [wrong, right]) => result.replace(wrong, right), text);
}

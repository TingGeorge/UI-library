import type { ComponentProps, ReactNode } from "react";
import type { Kind } from "../files/data";
import coast from "../files/images/coast.jpg";
import { type Steps, Text } from "../../src";
import lookout from "./images/lookout.jpg";
import trail from "./images/trail.jpg";

export type Attachment = {
    id: string;
    name: string;
    kind: Kind;
    image?: string;
};

export type Message = {
    text: string;
    files: Attachment[];
};

export type Step = {
    title: string;
    /** What it did, one line each. The demo finishes one line at a time. */
    lines: string[];
};

type EmailAsk = {
    kind: "email";
    title: string;
    to: string;
    subject: string;
    body: string;
};

type ChoiceAsk = {
    kind: "choice";
    title: string;
    options: {
        label: string;
        note: string;
    }[];
};

export type Ask = (EmailAsk | ChoiceAsk) & {
    /** The work stops before this step until there is a reply. */
    beforeStep: number;
};

export type Reply = {
    text: string;
    isDeclined: boolean;
};

export type Task = {
    id: number;
    title: string;
    request: string;
    files?: Attachment[];
    intro: string;
    steps: Step[];
    ask?: Ask;
    answer: (reply: Reply | undefined) => string;
    result?: {
        title: string;
        kind: string;
        /** Each part appears once this many lines are finished. */
        parts: {
            after: number;
            content: ReactNode;
        }[];
    };
    done: number;
    isPaused: boolean;
    reply?: Reply;
    notes: Message[];
};

export type Status = "working" | "waiting" | "paused" | "done";

export function countActions(steps: Step[]): number {
    return steps.reduce((sum, { lines }) => sum + lines.length, 0);
}

export function statusOf(task: Task): Status {
    if (task.done >= countActions(task.steps)) {
        return "done";
    }

    const isAsking = task.ask && task.done === countActions(task.steps.slice(0, task.ask.beforeStep));
    if (isAsking && !task.reply) {
        return "waiting";
    }
    return task.isPaused ? "paused" : "working";
}

/** Each step with how far it is, the way the Steps component shows it. */
export function describeSteps(task: Task): ComponentProps<typeof Steps>["steps"] {
    const status = statusOf(task);
    const firstSkipped = task.reply?.isDeclined ? task.ask?.beforeStep : undefined;

    return task.steps.map(({ title, lines }, index) => {
        if (firstSkipped !== undefined && index >= firstSkipped) {
            return { title, status: "skipped" };
        }

        const finished = task.done - countActions(task.steps.slice(0, index));
        if (finished >= lines.length) {
            return { title, status: "done", lines };
        }
        if (finished < 0 || status === "waiting") {
            return { title, status: "next" };
        }
        return { title, status, lines: lines.slice(0, finished + 1) };
    });
}

export function createTask(id: number, { text, files }: Message): Task {
    return {
        id,
        title: text || files[0].name,
        request: text,
        files,
        intro: "I'll work out what you need first, then put it together.",
        steps: [
            { title: "Understand the request", lines: ["Read your message", "List what to do"] },
            { title: "Find what's needed", lines: ["Look through related notes", "Pick the useful parts"] },
            { title: "Put it together", lines: ["Write the main points", "Check it once"] },
        ],
        answer: () => "Done. This is a demo of the interface, so nothing was really carried out.",
        done: 0,
        isPaused: false,
        notes: [],
    };
}

export const SAMPLE_TASKS: Task[] = [
    {
        id: 1,
        title: "East coast hike journal",
        request:
            "Turn last weekend's hike photos and route into a journal, then send it to the friends who came along.",
        files: [
            { id: "sunset", name: "East coast sunset.jpg", kind: "image", image: coast },
            { id: "trail", name: "Trail above the sea.jpg", kind: "image", image: trail },
            { id: "lookout", name: "Lookout at half past four.jpg", kind: "image", image: lookout },
            { id: "route", name: "east-coast.gpx", kind: "other" },
        ],
        intro: "I'll go through the photos and route, then write the journal. You'll see the email before it goes out.",
        steps: [
            {
                title: "Go through photos and route",
                lines: [
                    "Read 48 photos from Dec 19",
                    "Read the route file east-coast.gpx",
                    "Placed photos on the route by time taken",
                ],
            },
            {
                title: "Choose the photos",
                lines: ["Set aside 31 blurry or repeated photos", "Picked 6 that tell the route best"],
            },
            {
                title: "Write the journal",
                lines: ["Wrote the opening and the route", "Wrote the sunset part", "Checked place names and times"],
            },
            { title: "Send it to your friends", lines: ["Attached the journal", "Sent to 3 people"] },
        ],
        ask: {
            kind: "email",
            beforeStep: 3,
            title: "Send this email?",
            to: "Jay, Fiona, Mina",
            subject: "Last weekend's east coast hike",
            body:
                "Hi all, last weekend's photos and route are attached.\nJust reply if you'd like to add or change anything.",
        },
        answer: (reply) =>
            reply?.isDeclined
                ? "The journal is ready and the email was not sent. Tell me when you want it to go out."
                : "The journal went out to 3 people. If someone sends more photos, I'll ask you before adding them.",
        result: {
            title: "East coast hike journal",
            kind: "Document",
            parts: [
                { after: 3, content: <img src={coast} alt="Coastal cliffs with the sun setting over the sea" /> },
                {
                    after: 3,
                    content: (
                        <dl>
                            <div>
                                <dt>Distance</dt>
                                <dd>12.4 km</dd>
                            </div>
                            <div>
                                <dt>Climb</dt>
                                <dd>620 m</dd>
                            </div>
                            <div>
                                <dt>Time</dt>
                                <dd>5 h 10 min</dd>
                            </div>
                        </dl>
                    ),
                },
                {
                    after: 6,
                    content: (
                        <p>
                            We set off from the trailhead at nine. The first three kilometers stay in the
                            trees, and the sea only appears after the second pavilion.
                        </p>
                    ),
                },
                {
                    after: 7,
                    content: (
                        <>
                            <Text as="h3" kind="heading">
                                Sunset on the last stretch
                            </Text>
                            <p>
                                We reached the lookout at half past four, just as the clouds opened. Four
                                of the six photos were taken here.
                            </p>
                        </>
                    ),
                },
            ],
        },
        done: 3,
        isPaused: false,
        notes: [],
    },
    {
        id: 2,
        title: "Sell the poster",
        request: "Put my east coast poster up for sale on the second-hand marketplace.",
        intro: "I'll check prices nearby first, then write the listing.",
        steps: [
            { title: "Check similar prices", lines: ["Found 14 similar items", "Compared how fast they sold"] },
            {
                title: "Write the listing",
                lines: ["Judged size and condition from the photo", "Wrote the title and description"],
            },
            { title: "Publish it", lines: ["Filled in the price", "Added the photo and published"] },
        ],
        ask: {
            kind: "choice",
            beforeStep: 2,
            title: "How much do you want for it?",
            options: [
                { label: "NT$ 380", note: "Sells faster. Most similar items go within 3 days" },
                { label: "NT$ 520", note: "The average for similar items nearby" },
                { label: "NT$ 680", note: "Slower, but some in good condition sold at this price" },
            ],
        },
        answer: (reply) =>
            `It's listed for ${reply?.text}. When someone asks, I'll check with you before replying.`,
        result: {
            title: "East coast sunset poster",
            kind: "Listing",
            parts: [
                { after: 4, content: <img src={coast} alt="Poster of a coastal sunset" /> },
                {
                    after: 4,
                    content: (
                        <>
                            <p>
                                A2, matte paper, flat corners and no creases. Hung for one month only.
                                Comes with its original tube.
                            </p>
                            <p>Pick up in person or have it shipped.</p>
                        </>
                    ),
                },
            ],
        },
        done: 4,
        isPaused: false,
        notes: [],
    },
    {
        id: 3,
        title: "12 articles saved this week",
        request: "Sort through the articles I saved this week and tell me which to read first.",
        intro: "I'll read them all, group them, and pick three for you.",
        steps: [
            {
                title: "Read 12 articles",
                lines: ["Opened 12 links", "1 needs a subscription, so only its summary was read"],
            },
            { title: "Group by topic", lines: ["Made three groups: interface design, AI tools, outdoors"] },
            { title: "Pick what to read first", lines: ["Compared with your recent notes", "Picked 3"] },
        ],
        answer: () =>
            "All sorted. Start with the two on interface design. One needs a subscription, so I only read its summary.",
        result: {
            title: "This week's reading",
            kind: "Document",
            parts: [
                {
                    after: 5,
                    content: (
                        <>
                            <Text as="h3" kind="heading">
                                Read these three first
                            </Text>
                            <ol>
                                <li>Why a sidebar should be quieter than the content</li>
                                <li>How fast motion stays out of the way</li>
                                <li>Show the plan before AI starts the work</li>
                            </ol>
                            <Text as="h3" kind="heading">
                                What they share
                            </Text>
                            <p>
                                All three say the same thing: people should know what is happening now,
                                without the screen asking for attention all the time.
                            </p>
                        </>
                    ),
                },
            ],
        },
        done: 5,
        isPaused: false,
        notes: [],
    },
];

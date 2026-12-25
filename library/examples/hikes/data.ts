import autumn from "./images/autumn.jpg";
import cedar from "./images/cedar.jpg";
import cliffs from "./images/cliffs.jpg";
import coast from "./images/coast.jpg";
import dawn from "./images/dawn.jpg";
import fog from "./images/fog.jpg";
import grass from "./images/grass.jpg";
import night from "./images/night.jpg";
import ridge from "./images/ridge.jpg";
import ridges from "./images/ridges.jpg";
import sunset from "./images/sunset.jpg";
import surf from "./images/surf.jpg";
import valley from "./images/valley.jpg";
import { type Land, measureRoute, type Route } from "./land";

export type Photo = {
    id: string;
    name: string;
    image: string;
    /** Width divided by height. */
    ratio: number;
};

export type Moment = {
    time: string;
    kilometer: number;
    title: string;
    text?: string;
    photos?: Photo[];
};

type HikeFacts = {
    id: string;
    name: string;
    /** Year, month from 0, day. */
    day: [number, number, number];
    friends?: string;
    text: string;
    kilometers: number;
    climb: number;
    minutes: number;
    lowest: number;
    land: Land;
    turns: [number, number][];
    moments: Moment[];
};

export type Hike = Omit<HikeFacts, "day" | "turns"> & {
    date: Date;
    route: Route;
};

/** What last year came to, for comparing. */
export const LAST_YEAR = {
    kilometers: 62.8,
    climb: 3480,
    minutes: 1465,
    count: 7,
};

const FACTS: HikeFacts[] = [
    {
        id: "east-coast",
        name: "East coast trail",
        day: [2026, 11, 19],
        friends: "Jay, Fiona and Mina",
        text: "A late start on purpose, to be at the lookout when the sun went down. Windy all day, and dry until the bus.",
        kilometers: 12.4,
        climb: 620,
        minutes: 310,
        lowest: 6,
        land: { seed: 21, hasCoast: true },
        turns: [[-2, -8], [9, 6], [22, 22], [35, 24], [40, 36], [54, 38], [58, 50], [72, 52], [78, 64], [93, 70]],
        moments: [
            {
                time: "11:40",
                kilometer: 0,
                title: "North harbor",
                text: "Cold wind, clear sky. Mina brought tea for everyone.",
            },
            {
                time: "12:35",
                kilometer: 2.6,
                title: "First cliffs",
                text: "The path turns and the whole coast opens up.",
                photos: [
                    { id: "cliffs", name: "First cliffs", image: cliffs, ratio: 640 / 827 },
                    { id: "ridges", name: "Ridges to the north", image: ridges, ratio: 1000 / 422 },
                ],
            },
            {
                time: "13:30",
                kilometer: 4.6,
                title: "Lunch on the rocks",
                text: "Forty minutes out of the wind, right above the water.",
                photos: [{ id: "surf", name: "Below the lunch spot", image: surf, ratio: 1 }],
            },
            {
                time: "14:25",
                kilometer: 5.5,
                title: "The long steps",
                text: "The steepest part of the day. Fiona counted 412 steps, Jay says 409.",
            },
            {
                time: "15:50",
                kilometer: 10.2,
                title: "Pebble beach",
                text: "Too cold to swim. Jay checked.",
            },
            {
                time: "16:30",
                kilometer: 11.7,
                title: "Lookout",
                text: "Just in time. Nobody said anything for a while.",
                photos: [
                    { id: "coast", name: "The whole coast", image: coast, ratio: 1200 / 675 },
                    { id: "sunset", name: "Sunset from the lookout", image: sunset, ratio: 900 / 600 },
                ],
            },
            { time: "16:50", kilometer: 12.4, title: "Bus stop", text: "The last bus leaves at five." },
        ],
    },
    {
        id: "cedar-forest",
        name: "Cedar forest loop",
        day: [2026, 10, 14],
        friends: "Lin",
        text: "Fog the whole morning, so no view at all. It was better that way.",
        kilometers: 8.6,
        climb: 410,
        minutes: 205,
        lowest: 1180,
        land: { seed: 4 },
        turns: [[20, 60], [28, 40], [44, 28], [62, 24], [76, 36], [72, 54], [54, 62], [38, 58], [22, 62]],
        moments: [
            {
                time: "08:20",
                kilometer: 1.1,
                title: "Into the fog",
                photos: [
                    { id: "cedar", name: "Old cedars", image: cedar, ratio: 640 / 820 },
                    { id: "fog", name: "Fog over the valley", image: fog, ratio: 960 / 640 },
                ],
            },
            { time: "10:10", kilometer: 5.2, title: "The oldest tree", text: "The two of us could not reach halfway around it." },
        ],
    },
    {
        id: "maple-ridge",
        name: "Maple ridge",
        day: [2026, 9, 24],
        friends: "Jay",
        text: "The longest day of the year, and the only one with sore knees after.",
        kilometers: 14.1,
        climb: 930,
        minutes: 385,
        lowest: 860,
        land: { seed: 9 },
        turns: [[6, 58], [18, 44], [30, 48], [42, 30], [56, 34], [66, 18], [82, 22], [94, 8]],
        moments: [
            { time: "07:05", kilometer: 0, title: "Trailhead", text: "Four degrees and no one else there." },
            {
                time: "10:40",
                kilometer: 8.2,
                title: "Red all the way down",
                photos: [{ id: "autumn", name: "Red all the way down", image: autumn, ratio: 960 / 640 }],
            },
        ],
    },
    {
        id: "night-walk",
        name: "Night walk to the lake",
        day: [2026, 8, 5],
        friends: "Mina",
        text: "No moon, so we kept the lamps off for the last part.",
        kilometers: 6.2,
        climb: 180,
        minutes: 130,
        lowest: 420,
        land: { seed: 33 },
        turns: [[12, 20], [28, 28], [40, 22], [56, 36], [70, 40], [84, 56]],
        moments: [
            {
                time: "21:15",
                kilometer: 4.8,
                title: "Lamps off",
                photos: [{ id: "night", name: "Lamps off", image: night, ratio: 960 / 640 }],
            },
        ],
    },
    {
        id: "waterfall",
        name: "Waterfall path",
        day: [2026, 6, 11],
        text: "Short and wet. Bring other shoes next time.",
        kilometers: 6.7,
        climb: 260,
        minutes: 150,
        lowest: 230,
        land: { seed: 52 },
        turns: [[24, 70], [30, 54], [46, 50], [48, 34], [62, 28], [66, 12]],
        moments: [{ time: "10:30", kilometer: 6.7, title: "The waterfall", text: "Loud enough that we had to shout." }],
    },
    {
        id: "long-grass",
        name: "Long grass ridge",
        day: [2026, 5, 13],
        friends: "Lin and Fiona",
        text: "Grass up to the shoulders and a good wind on top.",
        kilometers: 9.8,
        climb: 540,
        minutes: 250,
        lowest: 610,
        land: { seed: 17 },
        turns: [[8, 18], [24, 30], [36, 24], [50, 40], [64, 38], [74, 54], [92, 58]],
        moments: [
            {
                time: "09:50",
                kilometer: 4.1,
                title: "Shoulder high",
                photos: [
                    { id: "grass", name: "Shoulder high", image: grass, ratio: 640 / 800 },
                    { id: "ridge", name: "The way we came", image: ridge, ratio: 960 / 540 },
                ],
            },
        ],
    },
    {
        id: "stone-gate",
        name: "Sunrise at Stone gate",
        day: [2026, 3, 25],
        friends: "Jay",
        text: "Up at three, on top at half past five.",
        kilometers: 7.4,
        climb: 690,
        minutes: 235,
        lowest: 940,
        land: { seed: 40 },
        turns: [[14, 64], [26, 56], [32, 42], [48, 40], [54, 26], [70, 22], [78, 8]],
        moments: [
            {
                time: "05:32",
                kilometer: 2.4,
                title: "First light",
                photos: [{ id: "dawn", name: "First light", image: dawn, ratio: 960 / 600 }],
            },
        ],
    },
    {
        id: "tea-valley",
        name: "Tea valley",
        day: [2026, 2, 7],
        text: "Easy walking between the farms, with a stop at every second one.",
        kilometers: 10.5,
        climb: 320,
        minutes: 215,
        lowest: 310,
        land: { seed: 61 },
        turns: [[6, 40], [20, 28], [36, 34], [50, 22], [64, 32], [80, 26], [96, 38]],
        moments: [
            {
                time: "11:20",
                kilometer: 5,
                title: "Above the farms",
                photos: [{ id: "valley", name: "Above the farms", image: valley, ratio: 960 / 540 }],
            },
        ],
    },
    {
        id: "first-hike",
        name: "First hike of the year",
        day: [2026, 0, 17],
        friends: "Lin",
        text: "Just to see if the boots still fit. They do.",
        kilometers: 5.3,
        climb: 210,
        minutes: 95,
        lowest: 90,
        land: { seed: 77 },
        turns: [[18, 30], [34, 22], [48, 34], [62, 26], [80, 40]],
        moments: [{ time: "14:10", kilometer: 3, title: "Turned around here", text: "It started to rain." }],
    },
];

export const HIKES: Hike[] = FACTS.map(({ day, turns, ...facts }) => ({
    ...facts,
    date: new Date(...day),
    route: measureRoute({ ...facts, turns }),
}));

export function photosOf(hike: Hike): Photo[] {
    return hike.moments.flatMap(({ photos = [] }) => photos);
}

export function formatDay(date: Date): string {
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function formatDuration(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}

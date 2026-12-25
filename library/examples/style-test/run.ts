/** On a map of MAP_WIDTH by MAP_HEIGHT, from the top left corner. */
export type Point = [x: number, y: number];

export type Checkpoint = {
    id: string;
    name: string;
    kilometer: number;
    /** Since the start. */
    time: string;
    /** Which point of the route it is, so that it always lies on the line. */
    routeIndex: number;
};

export type Run = {
    name: string;
    date: string;
    facts: {
        name: string;
        value: string;
    }[];
    /** Says the shape of the route in words, for a screen reader. */
    routeSummary: string;
    /** From the start to the finish. */
    route: Point[];
    checkpoints: Checkpoint[];
};

export const MAP_WIDTH = 480;
export const MAP_HEIGHT = 360;

export const mirrorLakeRun: Run = {
    name: "Mirror Lake ridge",
    date: "Sunday, December 20, 2026",
    facts: [
        { name: "Distance", value: "12.6 km" },
        { name: "Time", value: "1:24:30" },
        { name: "Climb", value: "540 m" },
        { name: "Pace", value: "6:42 /km" },
    ],
    routeSummary:
        "Map of the 12.6 km route. It climbs north to Eagle Point, then runs down past Mirror Lake to the finish.",
    route: [
        [58, 304],
        [66, 270],
        [98, 252],
        [104, 218],
        [74, 192],
        [62, 158],
        [86, 128],
        [122, 118],
        [142, 88],
        [184, 72],
        [226, 92],
        [262, 80],
        [298, 104],
        [342, 98],
        [382, 120],
        [386, 156],
        [414, 184],
        [406, 222],
        [368, 246],
        [372, 280],
        [344, 306],
    ],
    checkpoints: [
        { id: "mill-gate", name: "Mill Gate", kilometer: 1.7, time: "10:50", routeIndex: 3 },
        { id: "fern-hollow", name: "Fern Hollow", kilometer: 3.5, time: "24:10", routeIndex: 6 },
        { id: "eagle-point", name: "Eagle Point", kilometer: 5.4, time: "41:30", routeIndex: 9 },
        { id: "north-shore", name: "North Shore", kilometer: 8.2, time: "58:40", routeIndex: 13 },
        { id: "old-quarry", name: "Old Quarry", kilometer: 10.7, time: "1:13:20", routeIndex: 17 },
    ],
};

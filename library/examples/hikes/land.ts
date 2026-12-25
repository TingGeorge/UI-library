/** Stands in for a map service: makes hills up, and measures a route on them. */

export type Point = {
    x: number;
    y: number;
};

export type Land = {
    seed: number;
    hasCoast?: boolean;
};

export type Route = {
    points: Point[];
    /** In meters, one for each point. */
    elevations: number[];
    kilometers: number;
    /** What the height of the land is multiplied by to get meters. */
    scale: number;
    /** Meters where the height of the land is zero. */
    zero: number;
};

type RouteFacts = {
    land: Land;
    /** Where the route turns. The line between them is rounded. */
    turns: [number, number][];
    kilometers: number;
    climb: number;
    lowest: number;
};

const ROUTE_POINTS = 200;

/** Everything there is to see. Wider than high, for a map across a large window. */
const AREA = { left: -190, right: 290, top: -110, bottom: 200, step: 2.5 };

/** Where the routes are. It has its own hills, so that more land around it does not change them. */
const MIDDLE = { from: -70, to: 170 };
const COAST_ANGLE = 0.69;

/** How far apart the lines are. High mountains need more, or the map turns gray. */
const CONTOUR_METERS = [20, 50, 100];
const MOST_CONTOURS = 18;

export function measureRoute({ land, turns, kilometers, climb, lowest }: RouteFacts): Route {
    const points = spaceEvenly(roundTurns(turns), ROUTE_POINTS);
    const heightAt = createHeight(land);
    const heights = points.map(({ x, y }) => heightAt(x, y));

    const steps = heights.slice(1).map((height, index) => height - heights[index]);
    const climbed = steps.filter((step) => step > 0).reduce((sum, step) => sum + step, 0);
    const scale = climb / climbed;
    const zero = lowest - Math.min(...heights) * scale;

    return {
        points,
        elevations: heights.map((height) => zero + height * scale),
        kilometers,
        scale,
        zero,
    };
}

export function pointAt(route: Route, kilometer: number): Point {
    const place = (kilometer / route.kilometers) * (route.points.length - 1);
    const index = Math.min(Math.floor(place), route.points.length - 2);
    return mix(route.points[index], route.points[index + 1], place - index);
}

export function elevationAt(route: Route, kilometer: number): number {
    const index = Math.round((kilometer / route.kilometers) * (route.elevations.length - 1));
    return route.elevations[index];
}

/** Lines of equal height as SVG paths. Every fifth one is separate, to be drawn stronger. */
export function drawContours(land: Land, route: Route) {
    const span = Math.max(...route.elevations) - Math.min(...route.elevations);
    const meters = CONTOUR_METERS.find((size) => span / size <= MOST_CONTOURS) ?? CONTOUR_METERS[2];
    const heightAt = createHeight(land);
    const columns = (AREA.right - AREA.left) / AREA.step + 1;
    const rows = (AREA.bottom - AREA.top) / AREA.step + 1;
    const grid = Array.from({ length: rows }, (_, row) =>
        Array.from({ length: columns }, (_, column) =>
            heightAt(AREA.left + column * AREA.step, AREA.top + row * AREA.step),
        ),
    );
    const highest = Math.max(...grid.flat()) * route.scale + route.zero;

    let thin = "";
    let strong = "";
    for (let level = Math.ceil(route.zero / meters) * meters; level < highest; level += meters) {
        const height = (level - route.zero) / route.scale;
        if (height <= 0.01) {
            continue;
        }

        const path = drawLevel(grid, height);
        if (level % (meters * 5) === 0) {
            strong += path;
        } else {
            thin += path;
        }
    }
    return { thin, strong };
}

/** The sea is everything up and to the right of the coast. */
export function drawSea(): string {
    const shore = Array.from({ length: 301 }, (_, index) => {
        const along = index * 2 - 250;
        return fromCoast(along, shoreAt(along));
    });
    const line = shore.map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L");
    const far = [fromCoast(350, 400), fromCoast(-250, 400)].map(({ x, y }) => `${x} ${y}`).join("L");
    return `M${line}L${far}Z`;
}

function createHeight({ seed, hasCoast }: Land) {
    const random = createRandom(seed);
    const middle = Array.from({ length: 70 }, () =>
        createHill(random, MIDDLE.from, MIDDLE.to, MIDDLE.from, MIDDLE.to),
    );
    const around = Array.from({ length: 170 }, () =>
        createHill(random, AREA.left, AREA.right, AREA.top, AREA.bottom),
    ).filter(({ x }) => x < MIDDLE.from || x > MIDDLE.to);
    const hills = [...middle, ...around];

    return (x: number, y: number) => {
        let height = 0;
        for (const hill of hills) {
            const distance = ((x - hill.x) ** 2 + (y - hill.y) ** 2) / hill.radius ** 2;
            height += hill.height * Math.exp(-distance);
        }
        if (!hasCoast) {
            return height;
        }

        const along = x * Math.cos(COAST_ANGLE) + y * Math.sin(COAST_ANGLE);
        const across = x * Math.sin(COAST_ANGLE) - y * Math.cos(COAST_ANGLE);
        const inland = Math.min(Math.max((shoreAt(along) - across) / 16, 0), 1);
        return (height + 0.25) * inland * inland * (3 - 2 * inland);
    };
}

function createHill(random: () => number, left: number, right: number, top: number, bottom: number) {
    return {
        x: left + random() * (right - left),
        y: top + random() * (bottom - top),
        radius: 8 + random() * 20,
        height: 0.2 + random() * 0.8,
    };
}

function shoreAt(along: number): number {
    return 13 + 4.5 * Math.sin(along / 9) + 2.5 * Math.sin(along / 4.1 + 1) + 1.2 * Math.sin(along / 1.9);
}

function fromCoast(along: number, across: number): Point {
    return {
        x: along * Math.cos(COAST_ANGLE) + across * Math.sin(COAST_ANGLE),
        y: along * Math.sin(COAST_ANGLE) - across * Math.cos(COAST_ANGLE),
    };
}

/** Marching squares: a line crosses a square where one corner is above the height and the next is not. */
function drawLevel(grid: number[][], height: number): string {
    let path = "";
    for (let row = 0; row < grid.length - 1; row += 1) {
        for (let column = 0; column < grid[row].length - 1; column += 1) {
            const corners = [
                { x: column, y: row },
                { x: column + 1, y: row },
                { x: column + 1, y: row + 1 },
                { x: column, y: row + 1 },
            ];
            const crossings: Point[] = [];

            corners.forEach((corner, index) => {
                const next = corners[(index + 1) % 4];
                const start = grid[corner.y][corner.x];
                const end = grid[next.y][next.x];
                if (start < height !== end < height) {
                    crossings.push(mix(corner, next, (height - start) / (end - start)));
                }
            });

            for (let index = 0; index < crossings.length; index += 2) {
                path += `M${place(crossings[index])}L${place(crossings[index + 1])}`;
            }
        }
    }
    return path;
}

function place({ x, y }: Point): string {
    return `${(AREA.left + x * AREA.step).toFixed(1)} ${(AREA.top + y * AREA.step).toFixed(1)}`;
}

function roundTurns(turns: [number, number][]): Point[] {
    const points = turns.map(([x, y]) => ({ x, y }));
    const line: Point[] = [];

    for (let index = 0; index < points.length - 1; index += 1) {
        const start = points[index];
        const end = points[index + 1];
        const before = points[index - 1] ?? start;
        const after = points[index + 2] ?? end;

        for (let part = 0; part < 1; part += 0.05) {
            line.push({
                x: curve(before.x, start.x, end.x, after.x, part),
                y: curve(before.y, start.y, end.y, after.y, part),
            });
        }
    }
    return [...line, points[points.length - 1]];
}

/** Catmull-Rom: goes through every point without a sharp corner. */
function curve(before: number, start: number, end: number, after: number, part: number): number {
    const bend = 2 * before - 5 * start + 4 * end - after;
    const twist = 3 * start - before - 3 * end + after;
    return 0.5 * (2 * start + (end - before) * part + bend * part ** 2 + twist * part ** 3);
}

function spaceEvenly(line: Point[], count: number): Point[] {
    const distances = [0];
    for (let index = 1; index < line.length; index += 1) {
        const step = Math.hypot(line[index].x - line[index - 1].x, line[index].y - line[index - 1].y);
        distances.push(distances[index - 1] + step);
    }

    const total = distances[distances.length - 1];
    let index = 1;
    return Array.from({ length: count }, (_, number) => {
        const wanted = (number / (count - 1)) * total;
        while (index < line.length - 1 && distances[index] < wanted) {
            index += 1;
        }
        const part = (wanted - distances[index - 1]) / (distances[index] - distances[index - 1]);
        return mix(line[index - 1], line[index], part);
    });
}

function mix(start: Point, end: Point, part: number): Point {
    return {
        x: start.x + (end.x - start.x) * part,
        y: start.y + (end.y - start.y) * part,
    };
}

/** The same seed always gives the same numbers, so a map looks the same every time. */
function createRandom(seed: number) {
    let state = seed;
    return () => {
        state = (state + 0x6d2b79f5) | 0;
        let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
        mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
        return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
    };
}

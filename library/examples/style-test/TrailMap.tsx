import type { CSSProperties } from "react";
import { MAP_HEIGHT, MAP_WIDTH, type Point, type Run } from "./run";

// Around the top of the hill, which is at 0, 0
const HILL: Point[] = [
    [-92, 6],
    [-70, -42],
    [-16, -58],
    [48, -54],
    [90, -14],
    [74, 34],
    [18, 50],
    [-48, 46],
];
const LAKE: Point[] = [
    [204, 178],
    [240, 156],
    [288, 164],
    [326, 172],
    [330, 212],
    [292, 236],
    [250, 256],
    [214, 238],
    [196, 208],
];
// Their corners lie outside the map
const WOODS: Point[][] = [
    [[-30, -30], [118, -30], [92, 26], [54, 62], [34, 102], [-30, 124]],
    [[510, 196], [462, 226], [436, 272], [416, 310], [396, 390], [510, 390]],
    [[104, 390], [122, 334], [160, 306], [198, 304], [220, 342], [226, 390]],
];
const CONTOUR_SCALES = [1.16, 0.88, 0.6, 0.32];

type TrailMapProps = {
    run: Run;
    selectedId: string | undefined;
    /** Undefined when the selected marker is clicked again. */
    onSelectedIdChange: (id: string | undefined) => void;
};

/** The markers are buttons on top of the drawing, so they keep their size when the map gets smaller. */
export function TrailMap({ run, selectedId, onSelectedIdChange }: TrailMapProps) {
    const { route, checkpoints } = run;

    return (
        <div className="trail-map">
            <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} role="img" aria-label={run.routeSummary}>
                {WOODS.map((edge) => (
                    <path key={String(edge)} className="trail-woods" d={smoothShape(edge)} />
                ))}
                <Hill center={[176, 92]} />
                <Hill center={[424, 62]} />
                <path className="trail-stream" d="M262 246C252 282 282 306 268 332C262 344 266 352 264 360" />
                <path className="trail-lake" d={smoothShape(LAKE)} />
                <path className="trail-line" d={smoothPath(route)} />
            </svg>

            <span className="trail-place" style={placeOnMap([268, 202])}>
                Mirror Lake
            </span>
            <span className="trail-end" style={placeOnMap(route[0])}>
                Start
            </span>
            <span className="trail-end" data-end="finish" style={placeOnMap(route[route.length - 1])}>
                Finish
            </span>

            {checkpoints.map(({ id, name, kilometer, time, routeIndex }, index) => {
                const point = route[routeIndex];

                return (
                    <button
                        key={id}
                        type="button"
                        className="trail-marker"
                        style={placeOnMap(point)}
                        aria-label={`Checkpoint ${index + 1}, ${name}, ${kilometer.toFixed(1)} km, ${time}`}
                        aria-pressed={id === selectedId}
                        onClick={() => onSelectedIdChange(id === selectedId ? undefined : id)}
                    >
                        {index + 1}
                        <span className="trail-marker-name" data-side={roomySide(point)}>
                            {name}
                        </span>
                    </button>
                );
            })}
        </div>
    );
}

function Hill({ center: [x, y] }: { center: Point }) {
    return CONTOUR_SCALES.map((scale) => (
        <path
            key={scale}
            className="trail-contour"
            d={smoothShape(HILL)}
            transform={`translate(${x} ${y}) scale(${scale})`}
        />
    ));
}

function placeOnMap([x, y]: Point): CSSProperties {
    return {
        left: `${(x / MAP_WIDTH) * 100}%`,
        top: `${(y / MAP_HEIGHT) * 100}%`,
    };
}

/** Which way a name grows, so that it stays on the map. */
function roomySide([x]: Point): "left" | "center" | "right" {
    if (x < MAP_WIDTH / 3) {
        return "right";
    }
    if (x > (MAP_WIDTH * 2) / 3) {
        return "left";
    }
    return "center";
}

function smoothPath(points: Point[]): string {
    return curveThrough([points[0], ...points, points[points.length - 1]]);
}

function smoothShape(edge: Point[]): string {
    return `${curveThrough([edge[edge.length - 1], ...edge, edge[0], edge[1]])}Z`;
}

/** Catmull-Rom, written as Bézier curves. The first and the last point only give the direction. */
function curveThrough(points: Point[]): string {
    const curves = points.slice(2, -1).map((end, index) => {
        const before = points[index];
        const start = points[index + 1];
        const after = points[index + 3];
        const leave = [start[0] + (end[0] - before[0]) / 6, start[1] + (end[1] - before[1]) / 6];
        const arrive = [end[0] - (after[0] - start[0]) / 6, end[1] - (after[1] - start[1]) / 6];

        return `C${leave} ${arrive} ${end}`;
    });

    return `M${points[1]}${curves.join("")}`;
}

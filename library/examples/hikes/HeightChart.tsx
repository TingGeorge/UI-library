import { type PointerEvent, useRef } from "react";
import type { Hike } from "./data";
import { elevationAt } from "./land";
import { useSize } from "./useSize";

const HEIGHT = 128;
const TOP = 26;
const BOTTOM = 20;
const LEFT = 38;
const RIGHT = 6;
const LABEL_WIDTH = 96;

type HeightChartProps = {
    hike: Hike;
    /** Where the mark is. Without it only the chart shows. */
    kilometer?: number;
    /** Undefined when the pointer leaves. */
    onPoint: (kilometer: number | undefined) => void;
};

/** How high every part of the route is. Pointing at it shows the same place on the map. */
export function HeightChart({ hike, kilometer, onPoint }: HeightChartProps) {
    const boxRef = useRef<HTMLDivElement>(null);
    const { width } = useSize(boxRef);
    const { elevations, kilometers } = hike.route;

    const ticks = pickTicks(Math.min(...elevations), Math.max(...elevations));
    const low = ticks[0];
    const high = ticks[ticks.length - 1];
    const plotWidth = width - LEFT - RIGHT;
    const plotHeight = HEIGHT - TOP - BOTTOM;
    const toX = (distance: number) => LEFT + (distance / kilometers) * plotWidth;
    const toY = (elevation: number) => TOP + (1 - (elevation - low) / (high - low)) * plotHeight;

    const line = elevations
        .map((elevation, index) => {
            const distance = (index / (elevations.length - 1)) * kilometers;
            return `${toX(distance).toFixed(1)} ${toY(elevation).toFixed(1)}`;
        })
        .join("L");
    const distanceStep = kilometers > 8 ? 4 : 2;
    const distances = Array.from({ length: Math.floor(kilometers / distanceStep) + 1 }, (_, i) => i * distanceStep);

    function followPointer(event: PointerEvent<HTMLDivElement>) {
        const x = event.clientX - event.currentTarget.getBoundingClientRect().left;
        const distance = ((x - LEFT) / plotWidth) * kilometers;
        onPoint(Math.min(Math.max(distance, 0), kilometers));
    }

    return (
        <div
            ref={boxRef}
            className="heights"
            onPointerDown={followPointer}
            onPointerMove={followPointer}
            onPointerLeave={() => onPoint(undefined)}
        >
            {width > 0 && (
                <svg width={width} height={HEIGHT} aria-hidden="true">
                    {ticks.map((tick) => (
                        <g key={tick}>
                            <line className="chart-grid" x1={LEFT} x2={width - RIGHT} y1={toY(tick)} y2={toY(tick)} />
                            <text x={LEFT - 8} y={toY(tick) + 4} textAnchor="end">
                                {tick.toLocaleString("en-US")}
                            </text>
                        </g>
                    ))}
                    {distances.map((distance) => (
                        <text
                            key={distance}
                            x={toX(distance)}
                            y={HEIGHT - 3}
                            textAnchor={distance === 0 ? "start" : "middle"}
                        >
                            {distance === 0 ? "0 km" : distance}
                        </text>
                    ))}
                    <path className="heights-area" d={`M${LEFT} ${toY(low)}L${line}L${toX(kilometers)} ${toY(low)}Z`} />
                    <path className="heights-line" d={`M${line}`} />
                    {kilometer !== undefined && (
                        <g>
                            <line
                                className="chart-cross"
                                x1={toX(kilometer)}
                                x2={toX(kilometer)}
                                y1={TOP - 4}
                                y2={toY(low)}
                            />
                            <circle
                                className="heights-dot"
                                cx={toX(kilometer)}
                                cy={toY(elevationAt(hike.route, kilometer))}
                                r="5"
                            />
                            <text
                                className="chart-value"
                                x={Math.min(Math.max(toX(kilometer), LEFT + LABEL_WIDTH / 2), width - LABEL_WIDTH / 2)}
                                y="12"
                                textAnchor="middle"
                            >
                                {describePlace(hike, kilometer)}
                            </text>
                        </g>
                    )}
                </svg>
            )}
            <input
                type="range"
                className="heights-keys"
                aria-label="Height along the route"
                aria-valuetext={describePlace(hike, kilometer ?? 0)}
                min={0}
                max={kilometers}
                step={0.1}
                value={kilometer ?? 0}
                onChange={(event) => onPoint(Number(event.target.value))}
                onBlur={() => onPoint(undefined)}
            />
        </div>
    );
}

function describePlace(hike: Hike, kilometer: number): string {
    return `${Math.round(elevationAt(hike.route, kilometer))} m at ${kilometer.toFixed(1)} km`;
}

/** Up to four round numbers that hold everything between them. */
function pickTicks(lowest: number, highest: number): number[] {
    const step = [50, 100, 200, 250, 500, 1000].find(
        (size) => Math.ceil(highest / size) - Math.floor(lowest / size) <= 3,
    );
    if (!step) {
        throw new Error(`No round step for heights from ${lowest} to ${highest} m`);
    }

    const first = Math.floor(lowest / step);
    const count = Math.max(Math.ceil(highest / step) - first, 1) + 1;
    return Array.from({ length: count }, (_, index) => (first + index) * step);
}

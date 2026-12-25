import { useMemo, useRef } from "react";
import type { Hike } from "./data";
import { drawContours, drawSea, type Point, pointAt } from "./land";
import { useSize } from "./useSize";

/** Room around the route, for the photos that stick out. */
const MARGIN = 44;

type TrailMapProps = {
    hike: Hike;
    /** How far along the route we are. Everything after it is lighter. */
    kilometer: number;
    /** The moment that is open now. */
    active?: number;
    onSelect: (moment: number) => void;
};

export function TrailMap({ hike, kilometer, active, onSelect }: TrailMapProps) {
    const boxRef = useRef<HTMLDivElement>(null);
    const { width, height } = useSize(boxRef);
    const { route, land, moments } = hike;
    const ground = useMemo(
        () => ({
            ...drawContours(land, route),
            sea: land.hasCoast && drawSea(),
        }),
        [land, route],
    );

    const { scale, left, top } = fitRoute(route.points, width, height);
    const toScreen = ({ x, y }: Point) => ({ x: left + x * scale, y: top + y * scale });
    const here = toScreen(pointAt(route, kilometer));
    const walkedCount = Math.floor((kilometer / route.kilometers) * (route.points.length - 1)) + 1;
    const line = route.points.map(toScreen);
    const start = line[0];
    const end = line[line.length - 1];

    return (
        <div ref={boxRef} className="map" role="group" aria-label={`Map of ${hike.name}`}>
            {width > 0 && (
                <>
                    {/* A layer of its own, because it is a lot to draw again while the mark moves */}
                    <svg className="map-ground" width={width} height={height} aria-hidden="true">
                        <g transform={`translate(${left} ${top}) scale(${scale})`}>
                            <path className="map-contour" d={ground.thin} />
                            <path className="map-contour map-contour-strong" d={ground.strong} />
                            {ground.sea && <path className="map-sea" d={ground.sea} />}
                        </g>
                    </svg>
                    <svg width={width} height={height} aria-hidden="true">
                        <path className="map-route-edge" d={drawLine(line)} />
                        <path className="map-route" d={drawLine(line)} />
                        <path className="map-route map-route-walked" d={drawLine([...line.slice(0, walkedCount), here])} />
                        <circle className="map-end" cx={start.x} cy={start.y} r="5" />
                        <circle className="map-end" cx={end.x} cy={end.y} r="5" />
                    </svg>
                    {moments.map((moment, index) => {
                        const position = toScreen(pointAt(route, moment.kilometer));
                        const [photo] = moment.photos ?? [];
                        return (
                            <button
                                key={moment.time}
                                type="button"
                                className={photo ? "map-photo" : "map-stop"}
                                style={{ left: position.x, top: position.y }}
                                aria-label={`${moment.time}, ${moment.title}`}
                                aria-current={index === active || undefined}
                                onClick={() => onSelect(index)}
                            >
                                {photo && <img src={photo.image} alt="" />}
                            </button>
                        );
                    })}
                    <span className="map-here" style={{ left: here.x, top: here.y }} />
                </>
            )}
        </div>
    );
}

function fitRoute(points: Point[], width: number, height: number) {
    const xs = points.map(({ x }) => x);
    const ys = points.map(({ y }) => y);
    const lowX = Math.min(...xs);
    const lowY = Math.min(...ys);
    const highX = Math.max(...xs);
    const highY = Math.max(...ys);
    const scale = Math.min((width - MARGIN * 2) / (highX - lowX), (height - MARGIN * 2) / (highY - lowY));

    return {
        scale,
        left: width / 2 - ((lowX + highX) / 2) * scale,
        top: height / 2 - ((lowY + highY) / 2) * scale,
    };
}

function drawLine(points: Point[]): string {
    return `M${points.map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`;
}

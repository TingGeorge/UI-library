import type { Hike } from "./data";

/** The shape of the route, small enough for an icon. */
export function RouteMark({ hike }: { hike: Hike }) {
    const points = hike.route.points.filter((_, index) => index % 8 === 0);
    const xs = points.map(({ x }) => x);
    const ys = points.map(({ y }) => y);
    const width = Math.max(...xs) - Math.min(...xs);
    const height = Math.max(...ys) - Math.min(...ys);
    const scale = 18 / Math.max(width, height);

    const path = points
        .map(({ x, y }) => {
            const left = 12 + (x - Math.min(...xs) - width / 2) * scale;
            const top = 12 + (y - Math.min(...ys) - height / 2) * scale;
            return `${left.toFixed(1)} ${top.toFixed(1)}`;
        })
        .join("L");

    return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={`M${path}`} />
        </svg>
    );
}

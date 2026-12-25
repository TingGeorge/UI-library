import { type KeyboardEvent, type ReactNode, useRef, useState } from "react";
import { Stack, Text } from "../../src";
import { nameSeat, type PriceGroup, type Seat } from "./show";

type SeatPlanProps = {
    groups: PriceGroup[];
    /** Once this many are selected, the other free seats cannot be picked. */
    limit: number;
    selectedIds: string[];
    onSelectedIdsChange: (ids: string[]) => void;
};

export function SeatPlan({ groups, limit, selectedIds, onSelectedIdsChange }: SeatPlanProps) {
    const planRef = useRef<HTMLDivElement>(null);
    const rows = groups.flatMap((group) => group.rows);
    const seats = rows.flat();
    const [tabStopId, setTabStopId] = useState(() => seats.find((seat) => !seat.isTaken)?.id);

    const freeCount = seats.filter((seat) => !seat.isTaken).length;
    const isFull = selectedIds.length >= limit;
    const summary = `Seat plan with the stage at the top. ${freeCount} of ${seats.length} seats are free.`;

    function toggle(seat: Seat) {
        setTabStopId(seat.id);

        if (selectedIds.includes(seat.id)) {
            onSelectedIdsChange(selectedIds.filter((id) => id !== seat.id));
            return;
        }

        if (!seat.isTaken && !isFull) {
            onSelectedIdsChange([...selectedIds, seat.id]);
        }
    }

    function handleKey(event: KeyboardEvent, seat: Seat) {
        // One Escape must not lose the whole choice, so it only takes back the seat it is pressed on
        if (event.key === "Escape" && selectedIds.includes(seat.id)) {
            toggle(seat);
            return;
        }

        const next = findNextSeat(rows, seat, event.key);
        if (next) {
            event.preventDefault();
            planRef.current?.querySelector<HTMLElement>(`[data-seat="${next.id}"]`)?.focus();
        }
    }

    return (
        <div
            ref={planRef}
            className="seat-plan"
            role="group"
            aria-label={`${summary} Move with the arrow keys.`}
        >
            <div className="seat-stage">
                <Text as="span" kind="small">
                    Stage
                </Text>
            </div>

            {groups.map((group) => (
                <div key={group.id} className="seat-group" role="group" aria-labelledby={`seat-group-${group.id}`}>
                    <Text
                        as="h3"
                        kind="small"
                        tone="normal"
                        id={`seat-group-${group.id}`}
                        className="seat-group-name"
                    >
                        {group.name}, ${group.price} a seat
                    </Text>
                    {group.rows.map((row) => (
                        <div key={row[0].row} className="seat-row">
                            <Text as="span" kind="small" className="seat-row-name" aria-hidden="true">
                                {row[0].row}
                            </Text>
                            {row.map((seat) => {
                                const isSelected = selectedIds.includes(seat.id);
                                const isLocked = isFull && !isSelected;

                                return (
                                    <button
                                        key={seat.id}
                                        type="button"
                                        className="seat"
                                        data-seat={seat.id}
                                        aria-label={`${nameSeat(seat)}, $${seat.price}${seat.isTaken ? ", taken" : ""}`}
                                        aria-pressed={isSelected}
                                        // Not `disabled`: the arrow keys and a screen reader still have to get here
                                        aria-disabled={seat.isTaken || isLocked}
                                        tabIndex={seat.id === tabStopId ? 0 : -1}
                                        onFocus={() => setTabStopId(seat.id)}
                                        onClick={() => toggle(seat)}
                                        onKeyDown={(event) => handleKey(event, seat)}
                                    >
                                        <SeatMark
                                            state={getSeatState(seat, isSelected, isLocked)}
                                            isWheelchairPlace={seat.isWheelchairPlace}
                                        >
                                            {seat.number}
                                        </SeatMark>
                                    </button>
                                );
                            })}
                        </div>
                    ))}
                </div>
            ))}
        </div>
    );
}

export function SeatLegend() {
    return (
        <Stack as="ul" direction="row" gap={16} isWrapping className="seat-legend">
            <LegendItem label="Free" mark={<SeatMark state="free" />} />
            <LegendItem label="Picked" mark={<SeatMark state="picked" />} />
            <LegendItem label="Taken" mark={<SeatMark state="taken" />} />
            <LegendItem label="Wheelchair place" mark={<SeatMark state="free" isWheelchairPlace />} />
        </Stack>
    );
}

function LegendItem({ label, mark }: { label: string; mark: ReactNode }) {
    return (
        <Stack as="li" direction="row" gap={8}>
            {mark}
            <Text as="span" kind="small">
                {label}
            </Text>
        </Stack>
    );
}

type SeatState = "free" | "locked" | "taken" | "picked";

type SeatMarkProps = {
    state: SeatState;
    isWheelchairPlace?: boolean;
    /** The seat number. */
    children?: ReactNode;
};

/** The same mark in the plan, in the legend and in the list of picked seats. */
export function SeatMark({ state, isWheelchairPlace = false, children }: SeatMarkProps) {
    return (
        <span className="seat-mark" data-state={state} aria-hidden="true">
            {isWheelchairPlace && (
                <svg viewBox="0 0 24 24">
                    <path d="M10 3.5h.01M10 7.5V14h6l3 6M10 10.5h5M6.8 11a5.5 5.5 0 1 0 7.7 7.2" />
                </svg>
            )}
            {!isWheelchairPlace && children}
        </span>
    );
}

function getSeatState(seat: Seat, isSelected: boolean, isLocked: boolean): SeatState {
    if (isSelected) {
        return "picked";
    }
    if (seat.isTaken) {
        return "taken";
    }
    return isLocked ? "locked" : "free";
}

function findNextSeat(rows: Seat[][], seat: Seat, key: string): Seat | undefined {
    const rowIndex = rows.findIndex((row) => row.includes(seat));
    const row = rows[rowIndex];
    const column = row.indexOf(seat);

    switch (key) {
        case "ArrowLeft":
            return row[column - 1];
        case "ArrowRight":
            return row[column + 1];
        case "ArrowUp":
            return rows[rowIndex - 1]?.[column];
        case "ArrowDown":
            return rows[rowIndex + 1]?.[column];
        case "Home":
            return row[0];
        case "End":
            return row[row.length - 1];
        default:
            return undefined;
    }
}

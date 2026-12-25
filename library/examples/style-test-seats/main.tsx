import { type MouseEvent, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Button, Dialog, EmptyState, ItemList, ItemRow, Page, Section, Stack, Text } from "../../src";
import { SeatLegend, SeatMark, SeatPlan } from "./SeatPlan";
import { ALL_SEATS, countSeats, nameSeat, PRICE_GROUPS, SEAT_LIMIT, type Seat, SHOW } from "./show";
import "./seats.css";

function BookingPage() {
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [isConfirming, setIsConfirming] = useState(false);
    const picksRef = useRef<HTMLElement>(null);

    // In the order they were picked, so a new one never pushes the others around
    const pickedSeats = selectedIds.flatMap((id) => ALL_SEATS.find((seat) => seat.id === id) ?? []);
    const total = pickedSeats.reduce((sum, seat) => sum + seat.price, 0);

    function takeBack(seat: Seat, event: MouseEvent<HTMLButtonElement>) {
        // The button goes away with its row, and the keyboard would start again at the top of the page
        const row = event.currentTarget.closest("li");
        const neighbour = row?.nextElementSibling ?? row?.previousElementSibling;
        const nextFocus = neighbour?.querySelector("button") ?? picksRef.current;
        nextFocus?.focus();

        setSelectedIds(selectedIds.filter((id) => id !== seat.id));
    }

    return (
        <Page width="wide" className="booking">
            <Stack as="main" gap={24}>
                <Stack as="header" gap={4}>
                    <Text as="h1" kind="title">
                        {SHOW.name}
                    </Text>
                    <Text kind="note">
                        {SHOW.date} · {SHOW.place}
                    </Text>
                </Stack>

                <div className="booking-parts">
                    <Section title="Choose seats" titleKind="heading" className="booking-plan">
                        <Stack gap={16}>
                            <Text kind="note" role="status">
                                {describeLimit(selectedIds.length)}
                            </Text>
                            <SeatLegend />
                            <SeatPlan
                                groups={PRICE_GROUPS}
                                limit={SEAT_LIMIT}
                                selectedIds={selectedIds}
                                onSelectedIdsChange={setSelectedIds}
                            />
                        </Stack>
                    </Section>

                    <Section
                        ref={picksRef}
                        tabIndex={-1}
                        title="Your seats"
                        titleKind="heading"
                        className="booking-picks"
                    >
                        {pickedSeats.length === 0 && (
                            <EmptyState
                                size="small"
                                title="No seats yet"
                                note="Pick a free seat in the plan."
                            />
                        )}
                        {pickedSeats.length > 0 && <PickedSeats seats={pickedSeats} onTakeBack={takeBack} />}
                    </Section>

                    <div className="booking-checkout">
                        <Stack className="booking-total" gap={0}>
                            <Text as="span" kind="note">
                                Total for {countSeats(pickedSeats.length)}
                            </Text>
                            <Text as="strong" kind="title">
                                ${total}
                            </Text>
                        </Stack>
                        <Button
                            variant="primary"
                            isWide
                            disabled={pickedSeats.length === 0}
                            onClick={() => setIsConfirming(true)}
                        >
                            Continue
                        </Button>
                    </div>
                </div>
            </Stack>

            <Dialog aria-label="Your booking" isOpen={isConfirming} onClose={() => setIsConfirming(false)}>
                <Stack gap={16}>
                    <Stack gap={4}>
                        <Text as="h2" kind="title">
                            {countSeats(pickedSeats.length)} for ${total}
                        </Text>
                        <Text kind="note">{SHOW.name}</Text>
                        <Text kind="note">{SHOW.date}</Text>
                    </Stack>
                    <PickedSeats seats={pickedSeats} />
                    <Text kind="note">This is a demo. No seats are held and nothing is paid.</Text>
                    <Stack direction="row" gap={8} justify="end">
                        <Button variant="outlined" onClick={() => setIsConfirming(false)}>
                            Change seats
                        </Button>
                    </Stack>
                </Stack>
            </Dialog>
        </Page>
    );
}

type PickedSeatsProps = {
    seats: Seat[];
    /** Leave it out for a list that is only there to read. */
    onTakeBack?: (seat: Seat, event: MouseEvent<HTMLButtonElement>) => void;
};

function PickedSeats({ seats, onTakeBack }: PickedSeatsProps) {
    return (
        <ItemList className="picked-seats">
            {seats.map((seat) => (
                <ItemRow
                    key={seat.id}
                    mark={
                        <SeatMark state="picked" isWheelchairPlace={seat.isWheelchairPlace}>
                            {seat.number}
                        </SeatMark>
                    }
                    name={nameSeat(seat)}
                >
                    <Stack direction="row" gap={4}>
                        <Text as="span" kind="note" className="picked-seat-price">
                            ${seat.price}
                        </Text>
                        {onTakeBack && (
                            <Button
                                icon={
                                    <svg viewBox="0 0 24 24" aria-hidden="true">
                                        <path d="M6 6l12 12M18 6 6 18" />
                                    </svg>
                                }
                                aria-label={`Take back ${nameSeat(seat)}`}
                                tooltip="Take back"
                                onClick={(event) => onTakeBack(seat, event)}
                            />
                        )}
                    </Stack>
                </ItemRow>
            ))}
        </ItemList>
    );
}

function describeLimit(count: number): string {
    if (count === 0) {
        return `Pick up to ${SEAT_LIMIT} seats.`;
    }
    if (count < SEAT_LIMIT) {
        return `${count} of ${SEAT_LIMIT} picked.`;
    }
    return `${count} of ${SEAT_LIMIT} picked. Take one back to pick another.`;
}

createRoot(document.getElementById("root") as HTMLElement).render(<BookingPage />);

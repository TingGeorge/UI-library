export type Seat = {
    id: string;
    row: string;
    number: number;
    price: number;
    isTaken: boolean;
    isWheelchairPlace: boolean;
};

export type PriceGroup = {
    id: string;
    name: string;
    price: number;
    rows: Seat[][];
};

export const SEATS_PER_ROW = 14;
export const SEAT_LIMIT = 6;

export const SHOW = {
    name: "The Lighthouse Keepers",
    date: "Friday 15 January, 7:30 pm",
    place: "Harbour Lane Theatre",
};

const TAKEN: Record<string, number[]> = {
    A: [5, 6, 7, 8, 9, 10],
    B: [3, 4, 7, 8, 9, 12],
    C: [6, 7, 8, 9, 10, 11],
    D: [1, 2, 7, 8],
    E: [5, 6, 9, 10, 11],
    F: [8, 9, 13, 14],
    G: [3, 4, 5],
    H: [10, 11],
    I: [7],
    J: [2, 8, 9],
};

const WHEELCHAIR_PLACES: Record<string, number[]> = { J: [1, 2, 13, 14] };

export const PRICE_GROUPS: PriceGroup[] = [
    makeGroup("front", "Front rows", 48, ["A", "B", "C", "D"]),
    makeGroup("back", "Back rows", 32, ["E", "F", "G", "H", "I", "J"]),
];

export const ALL_SEATS = PRICE_GROUPS.flatMap((group) => group.rows.flat());

export function nameSeat({ row, number, isWheelchairPlace }: Seat): string {
    if (isWheelchairPlace) {
        return `Row ${row}, wheelchair place ${number}`;
    }

    return `Row ${row}, seat ${number}`;
}

export function countSeats(count: number): string {
    return count === 1 ? "1 seat" : `${count} seats`;
}

function makeGroup(id: string, name: string, price: number, rowNames: string[]): PriceGroup {
    const rows = rowNames.map((row) => {
        return Array.from({ length: SEATS_PER_ROW }, (_, index) => {
            const number = index + 1;

            return {
                id: `${row}${number}`,
                row,
                number,
                price,
                isTaken: TAKEN[row].includes(number),
                isWheelchairPlace: WHEELCHAIR_PLACES[row]?.includes(number) ?? false,
            };
        });
    });

    return { id, name, price, rows };
}

import { CATEGORIES, type Category, CONDITIONS, type Condition, type Listing } from "./data";

export const HIGHEST_PRICE = 250;
export const FARTHEST = 10;

export type FilterChoices = {
    /** None chosen means all of them. */
    categories: Category[];
    conditions: Condition[];
    prices: [number, number];
    /** In kilometers. */
    distance: number;
};

export const NO_FILTERS: FilterChoices = {
    categories: [],
    conditions: [],
    prices: [0, HIGHEST_PRICE],
    distance: FARTHEST,
};

export const ORDERS = {
    newest: "Newest first",
    cheapest: "Lowest price first",
    nearest: "Nearest first",
};

export type Order = keyof typeof ORDERS;

export function findListings(listings: Listing[], choices: FilterChoices, query: string, order: Order): Listing[] {
    const typed = query.trim().toLowerCase();
    const { categories, conditions, prices, distance } = choices;

    const found = listings.filter(
        (item) =>
            (categories.length === 0 || categories.includes(item.category)) &&
            (conditions.length === 0 || conditions.includes(item.condition)) &&
            item.price >= prices[0] &&
            item.price <= prices[1] &&
            item.distance <= distance &&
            item.title.toLowerCase().includes(typed),
    );

    const orderBy = {
        newest: (item: Listing) => item.daysAgo,
        cheapest: (item: Listing) => item.price,
        nearest: (item: Listing) => item.distance,
    }[order];
    return found.sort((first, second) => orderBy(first) - orderBy(second));
}

/** What each filter is set to, in words. Undefined while it lets everything through. */
export function describeChoices({ categories, conditions, prices, distance }: FilterChoices) {
    const isAnyPrice = prices[0] === 0 && prices[1] === HIGHEST_PRICE;

    return {
        category: joinNames(CATEGORIES.filter((name) => categories.includes(name))),
        price: isAnyPrice ? undefined : `$${prices[0]} to $${prices[1]}`,
        condition: joinNames(CONDITIONS.filter((name) => conditions.includes(name))),
        distance: distance === FARTHEST ? undefined : `Up to ${distance} km`,
    };
}

function joinNames([first, ...others]: string[]): string | undefined {
    return others.length > 0 ? `${first} +${others.length}` : first;
}

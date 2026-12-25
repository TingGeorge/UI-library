import lookout from "../agent/images/lookout.jpg";

const IMAGES = import.meta.glob<string>("./images/*.svg", { eager: true, import: "default" });

export const CATEGORIES = ["Furniture", "Home", "Electronics", "Outdoor"] as const;
export const CONDITIONS = ["New", "Like new", "Good", "Used"] as const;

export type Category = (typeof CATEGORIES)[number];
export type Condition = (typeof CONDITIONS)[number];

export type Review = {
    name: string;
    stars: number;
    date: string;
    text: string;
};

export type Seller = {
    id: string;
    name: string;
    note: string;
    image?: string;
    reviews: Review[];
};

export type Listing = {
    id: string;
    title: string;
    price: number;
    category: Category;
    condition: Condition;
    /** In kilometers. */
    distance: number;
    daysAgo: number;
    stock: number;
    isReserved?: boolean;
    text: string;
    sellerId: string;
    photos: {
        id: string;
        name: string;
        image: string;
    }[];
};

export const SELLERS: Seller[] = [
    {
        id: "lin",
        name: "Lin Chen",
        note: "Answers within an hour",
        image: lookout,
        reviews: [
            { name: "Jay Park", stars: 5, date: "Dec 12", text: "Exactly as described, and Lin helped me carry it to the car." },
            { name: "Fiona Walsh", stars: 5, date: "Dec 3", text: "Wrapped so well that it took ten minutes to open." },
            { name: "Mina", stars: 4, date: "Nov 21", text: "One more scratch than in the photos. Lin took five dollars off without being asked." },
            { name: "Tom Becker", stars: 5, date: "Nov 9", text: "On time, friendly, and the price was fair." },
            { name: "Ana Ruiz", stars: 5, date: "Oct 30", text: "Second time I bought something here. Just as easy." },
            { name: "Noah", stars: 3, date: "Oct 14", text: "Good lamp, but we had to move the pickup twice." },
            { name: "Priya Shah", stars: 5, date: "Sep 28", text: "Even better than it looked." },
        ],
    },
    {
        id: "maya",
        name: "Maya Torres",
        note: "Answers the same day",
        reviews: [
            { name: "Owen", stars: 5, date: "Dec 15", text: "Clean, works, and came with the manual." },
            { name: "Sofia Lind", stars: 4, date: "Nov 27", text: "All good. The box was missing, which was in the text." },
            { name: "Ken Ito", stars: 4, date: "Oct 19", text: "Quick to answer and easy to find." },
        ],
    },
    {
        id: "owen",
        name: "Owen",
        note: "New here",
        reviews: [],
    },
];

export const LISTINGS: Listing[] = [
    {
        id: "chair",
        title: "Lounge chair in green wool",
        price: 140,
        category: "Furniture",
        condition: "Like new",
        distance: 2.1,
        daysAgo: 1,
        stock: 1,
        text: "Oak frame, wool cover, and very comfortable. It stood in a guest room for a year. Moving to a smaller place, so it has to go.",
        sellerId: "lin",
        photos: findPhotos("chair", "Lounge chair"),
    },
    {
        id: "camera",
        title: "Film camera with 50 mm lens",
        price: 185,
        category: "Electronics",
        condition: "Good",
        distance: 3.4,
        daysAgo: 2,
        stock: 1,
        text: "Tested with two rolls last month. The light meter works and the glass is clear. A strap comes with it.",
        sellerId: "maya",
        photos: findPhotos("camera", "Film camera"),
    },
    {
        id: "lamp",
        title: "Red dome lamp",
        price: 48,
        category: "Home",
        condition: "Good",
        distance: 2.1,
        daysAgo: 2,
        stock: 1,
        text: "Warm light and a heavy brass foot. The cable is new.",
        sellerId: "lin",
        photos: findPhotos("lamp", "Dome lamp"),
    },
    {
        id: "bicycle",
        title: "City bicycle, size M",
        price: 220,
        category: "Outdoor",
        condition: "Good",
        distance: 4.8,
        daysAgo: 3,
        stock: 1,
        isReserved: true,
        text: "New tires and brakes this spring. One gear, so there is little that can break.",
        sellerId: "owen",
        photos: findPhotos("bicycle", "City bicycle"),
    },
    {
        id: "vase",
        title: "Two ceramic vases",
        price: 26,
        category: "Home",
        condition: "Like new",
        distance: 0.8,
        daysAgo: 4,
        stock: 1,
        text: "Made by hand in a small studio. The branches are included if you like them.",
        sellerId: "maya",
        photos: findPhotos("vase", "Two vases"),
    },
    {
        id: "record-player",
        title: "Record player in walnut",
        price: 165,
        category: "Electronics",
        condition: "Used",
        distance: 6.3,
        daysAgo: 5,
        stock: 1,
        text: "The needle was changed last year. The lid has light scratches that you only see from the side.",
        sellerId: "lin",
        photos: findPhotos("record-player", "Record player"),
    },
    {
        id: "backpack",
        title: "Canvas backpack, 24 liters",
        price: 38,
        category: "Outdoor",
        condition: "Used",
        distance: 1.5,
        daysAgo: 6,
        stock: 1,
        text: "It has been up a few mountains and shows it. Every buckle still closes.",
        sellerId: "owen",
        photos: findPhotos("backpack", "Canvas backpack"),
    },
    {
        id: "headphones",
        title: "Headphones with leather pads",
        price: 95,
        category: "Electronics",
        condition: "Like new",
        distance: 3.4,
        daysAgo: 8,
        stock: 1,
        text: "Worn for a week, then I went back to small ones. Cable and case are in the box.",
        sellerId: "maya",
        photos: findPhotos("headphones", "Headphones"),
    },
    {
        id: "kettle",
        title: "Yellow enamel kettle",
        price: 22,
        category: "Home",
        condition: "Good",
        distance: 2.1,
        daysAgo: 9,
        stock: 1,
        text: "Holds two liters. A small chip under the handle that nobody has found so far.",
        sellerId: "lin",
        photos: findPhotos("kettle", "Enamel kettle"),
    },
    {
        id: "tent",
        title: "Tent for two",
        price: 75,
        category: "Outdoor",
        condition: "Good",
        distance: 9.2,
        daysAgo: 11,
        stock: 1,
        text: "Dry in heavy rain, twice. Up in ten minutes, or five if you have done it before.",
        sellerId: "owen",
        photos: findPhotos("tent", "Tent"),
    },
    {
        id: "print",
        title: "Sunset print in an oak frame",
        price: 32,
        category: "Home",
        condition: "New",
        distance: 0.8,
        daysAgo: 12,
        stock: 6,
        text: "From a small run that I printed for a show. Real glass, and a hook on the back.",
        sellerId: "maya",
        photos: findPhotos("print", "Sunset print"),
    },
    {
        id: "clock",
        title: "Wooden desk clock",
        price: 30,
        category: "Home",
        condition: "Good",
        distance: 6.3,
        daysAgo: 15,
        stock: 1,
        text: "Keeps good time and does not tick. Runs on one battery.",
        sellerId: "lin",
        photos: findPhotos("clock", "Desk clock"),
    },
];

function findPhotos(id: string, name: string): Listing["photos"] {
    return [1, 2, 3].map((number) => ({
        id: `${id}-${number}`,
        name: number === 1 ? name : `${name}, close up ${number - 1}`,
        image: IMAGES[`./images/${id}-${number}.svg`],
    }));
}

export function formatDaysAgo(days: number): string {
    return days === 1 ? "yesterday" : `${days} days ago`;
}

/** With one digit after the point. */
export function average(stars: number[]): number {
    const sum = stars.reduce((total, given) => total + given, 0);
    return Math.round((sum / stars.length) * 10) / 10;
}

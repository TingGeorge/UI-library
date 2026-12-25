export type Note = {
    id: number;
    folder: string;
    title: string;
    html: string;
    edited: Date;
};

export const FOLDERS = ["Research", "Trips", "Personal"];
export const EMPTY_NOTE = "<p><br></p>";

function daysAgo(days: number, hour: number, minute: number): Date {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate() - days, hour, minute);
}

// "there first listing" is a mistake on purpose, so there is something to fix
export const SAMPLE_NOTES: Note[] = [
    {
        id: 1,
        folder: "Research",
        title: "What makes a listing sell",
        edited: daysAgo(0, 10, 42),
        html: `
            <p>I talked to six people who sell used things online, and honestly most of them gave up before they even finished there first listing. The main reason is basically that writing the description feels like homework. People really don't know what buyers want to read, so they just stop.</p>
            <h2>What works</h2>
            <p>Good photos matter way more than a long text. Mei told me that a chair with a photo in daylight sold in two days, while a similar one with a dark photo was online for three weeks.</p>
            <ul>
                <li>Three photos are enough: the whole thing, a close-up and any damage.</li>
                <li>Say what is wrong with it. Buyers ask anyway.</li>
                <li>A round price gets more messages than an exact one.</li>
            </ul>
            <h2>An idea to try</h2>
            <p>We could maybe let people take the photos first, and then the app writes the description for them. They would only have to check the price and press publish.</p>`,
    },
    {
        id: 2,
        folder: "Research",
        title: "Interview with Mei",
        edited: daysAgo(3, 16, 20),
        html: `
            <p>Mei sells furniture when she moves, about once a year.</p>
            <h2>Photos</h2>
            <p>The chair by the window sold in two days. A similar chair with a dark photo took three weeks. She now carries everything to the balcony before taking pictures.</p>
            <h2>Writing</h2>
            <p>She rewrites the description four or five times and still feels unsure about it. She copies the size from the shop page when she can find it.</p>`,
    },
    {
        id: 3,
        folder: "Research",
        title: "Interview with Jonas",
        edited: daysAgo(5, 11, 5),
        html: `
            <p>Jonas tried to sell his old camera twice and never published it.</p>
            <h2>Where he stopped</h2>
            <p>The empty description box was the moment he closed the app. He did not know which details a buyer would care about.</p>
            <h2>Price</h2>
            <p>He looked at eleven other listings to find a fair price. He would accept a suggestion if he could see where it came from.</p>`,
    },
    {
        id: 4,
        folder: "Trips",
        title: "Qixing ridge hike",
        edited: daysAgo(1, 21, 14),
        html: `
            <p>Saturday, start at 6:30 from the Xiaoyoukeng side. About four hours with breaks.</p>
            <h2>Weather</h2>
            <p>The ridge is open and gets cold wind before noon. Fog usually comes in after one o'clock, so be off the top by then.</p>
            <h2>Still to do</h2>
            <ul>
                <li>Buy a new water bottle, the old one leaks.</li>
                <li>Download the offline map.</li>
                <li>Ask Lin to bring the second pair of poles.</li>
            </ul>`,
    },
    {
        id: 5,
        folder: "Trips",
        title: "East coast in two days",
        edited: daysAgo(8, 19, 30),
        html: `
            <p>Take the early train and rent a scooter at the station. The best light on the cliffs is in the last hour before sunset.</p>
            <p>Book the room on the hill, not the one by the road. The road is loud from five in the morning.</p>`,
    },
    {
        id: 6,
        folder: "Personal",
        title: "Books to come back to",
        edited: daysAgo(12, 22, 8),
        html: `
            <ul>
                <li>The one about paper maps, chapter four.</li>
                <li>Short stories, the train one near the end.</li>
            </ul>`,
    },
];

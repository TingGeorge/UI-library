import { useState } from "react";
import coast from "../examples/hikes/images/coast.jpg";
import cedar from "../examples/hikes/images/cedar.jpg";
import dawn from "../examples/hikes/images/dawn.jpg";
import fog from "../examples/hikes/images/fog.jpg";
import grass from "../examples/hikes/images/grass.jpg";
import ridges from "../examples/hikes/images/ridges.jpg";
import surf from "../examples/hikes/images/surf.jpg";
import { BarChart, FilePreview, PhotoWall, Stat, Stats, Text, Timeline, TimelineItem } from "../src";
import { Example } from "./pages";

const SPENDING = [
    { id: "mon", label: "Mon", name: "Monday", value: 42 },
    { id: "tue", label: "Tue", name: "Tuesday", value: 18 },
    { id: "wed", label: "Wed", name: "Wednesday", value: 65 },
    { id: "thu", label: "Thu", name: "Thursday", value: 0 },
    { id: "fri", label: "Fri", name: "Friday", value: 88 },
    { id: "sat", label: "Sat", name: "Saturday", value: 124 },
    { id: "sun", label: "Sun", name: "Sunday", value: 57 },
];

const VISITORS = [
    { id: "search", label: "Search", value: 1840 },
    { id: "social", label: "Social", value: 960 },
    { id: "email", label: "Email", value: 720 },
    { id: "links", label: "Links", value: 410 },
];

const PHOTOS = [
    { id: "coast", name: "The whole coast", image: coast, ratio: 1200 / 675 },
    { id: "cedar", name: "Old cedars", image: cedar, ratio: 640 / 820 },
    { id: "dawn", name: "First light", image: dawn, ratio: 960 / 600 },
    { id: "ridges", name: "Ridges to the north", image: ridges, ratio: 1000 / 422 },
    { id: "surf", name: "Below the cliffs", image: surf, ratio: 1 },
    { id: "fog", name: "Fog over the valley", image: fog, ratio: 960 / 640 },
    { id: "grass", name: "Shoulder high", image: grass, ratio: 640 / 800 },
];

const SQUARE_PHOTOS = PHOTOS.map(({ id, name, image }) => ({ id, name, image }));

export function DataPage() {
    const [openedPhoto, setOpenedPhoto] = useState<string>();
    const [chosenIds, setChosenIds] = useState<string[]>([]);

    return (
        <>
            <Example title="Stats" note="A name, a number and an optional line below. They wrap when there is no room.">
                <div className="wide">
                    <Stats>
                        <Stat name="Sales" value="$4,280" note="12% more than last week" />
                        <Stat name="Orders" value={63} note="8 more" />
                        <Stat name="Returns" value={2} note="Same as last week" />
                    </Stats>
                </div>
            </Example>
            <Example
                title="Bar chart to click"
                note="Click a bar to select it, and again to clear it. The app can change what is below."
            >
                <Spending />
            </Example>
            <Example title="Bar chart to read" note="Numbers show on hover. The highest bar always shows its own.">
                <BarChart
                    className="wide"
                    aria-label="Visitors"
                    bars={VISITORS}
                    format={(count) => count.toLocaleString("en-US")}
                />
            </Example>
            <Example
                title="Timeline"
                note="Times or dates line up on the left by themselves. The strong dot is where you are now."
            >
                <Timeline className="wide">
                    <TimelineItem time="Dec 20" title="Order placed" note="Paid by card." />
                    <TimelineItem time="Dec 21" title="Packed" />
                    <TimelineItem time="Today" title="On the way" note="Arrives before six." isCurrent />
                </Timeline>
            </Example>
            <Example title="Timeline with photos" note="Anything can go below an entry. Here it is a small photo wall.">
                <Timeline className="wide">
                    <TimelineItem time="08:20" title="Into the fog" note="No view at all. It was better that way.">
                        <PhotoWall photos={[PHOTOS[1], PHOTOS[5]]} size="small" onOpen={setOpenedPhoto} />
                    </TimelineItem>
                    <TimelineItem time="10:10" title="The oldest tree" />
                </Timeline>
            </Example>
            <Example
                title="Photo wall"
                note="Photos keep their shape, and each row has one height. Click one to open it."
            >
                <PhotoWall className="wide" photos={PHOTOS} onOpen={setOpenedPhoto} />
            </Example>
            <Example
                title="Photo wall in squares"
                note="Without a shape, photos are cropped to squares for a tidier row."
            >
                <PhotoWall className="wide" photos={SQUARE_PHOTOS} size="small" onOpen={setOpenedPhoto} />
            </Example>
            <Example
                title="Photo wall to choose from"
                note="Chosen photos get a ring and a check mark. The others stay clean."
            >
                <PhotoWall
                    className="wide"
                    photos={SQUARE_PHOTOS}
                    size="small"
                    selectedIds={chosenIds}
                    onSelectedIdsChange={setChosenIds}
                />
            </Example>
            <FilePreview files={PHOTOS} openId={openedPhoto} onOpenIdChange={setOpenedPhoto} />
        </>
    );
}

function Spending() {
    const [day, setDay] = useState<string>();
    const shown = SPENDING.filter(({ id }) => day === undefined || id === day);
    const total = shown.reduce((sum, { value }) => sum + value, 0);

    return (
        <div className="wide">
            <Text kind="note">
                {day ? shown[0].name : "This week"}: ${total}
            </Text>
            <BarChart
                aria-label="Spending by day"
                bars={SPENDING}
                format={(dollars) => `$${dollars}`}
                selectedId={day}
                onSelectedIdChange={setDay}
            />
        </div>
    );
}

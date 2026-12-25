import { useEffect, useRef, useState } from "react";
import {
    FilePreview,
    Page,
    PhotoWall,
    Stack,
    Stat,
    Stats,
    Text,
    Timeline,
    TimelineItem,
    useMediaQuery,
} from "../../src";
import { formatDuration, type Hike, photosOf } from "./data";
import { HeightChart } from "./HeightChart";
import { TrailMap } from "./TrailMap";
import { useWalk } from "./useWalk";

/** A moment is open once it is in the upper part of the page. */
const READING_LINE = 0.4;

type HikePageProps = {
    hike: Hike;
};

export function HikePage({ hike }: HikePageProps) {
    const storyRef = useRef<HTMLDivElement>(null);
    const [active, setActive] = useState<number>();
    const [pointed, setPointed] = useState<number>();
    const [openedPhoto, setOpenedPhoto] = useState<string>();
    const { route, moments } = hike;

    // Next to the story the map stays in view and follows it. A narrow window has room only above it.
    const followsStory = !useMediaQuery("(max-width: 860px)");

    const reached = active === undefined ? route.kilometers : moments[active].kilometer;
    const walked = useWalk(reached);

    useEffect(() => {
        const story = storyRef.current;
        if (!story || !followsStory) {
            setActive(undefined);
            return;
        }

        function followStory() {
            if (story) {
                setActive(findOpenMoment(story));
            }
        }

        story.addEventListener("scroll", followStory, { passive: true });
        return () => story.removeEventListener("scroll", followStory);
    }, [followsStory]);

    function showMoment(index: number) {
        const moment = storyRef.current?.querySelectorAll(".moment")[index];
        const isStill = matchMedia("(prefers-reduced-motion: reduce)").matches;
        moment?.scrollIntoView({ block: followsStory ? "center" : "start", behavior: isStill ? "auto" : "smooth" });
        if (followsStory) {
            setActive(index);
        }
    }

    const map = <TrailMap hike={hike} kilometer={pointed ?? walked} active={active} onSelect={showMoment} />;
    const heights = (
        <HeightChart
            hike={hike}
            kilometer={pointed ?? (active === undefined ? undefined : walked)}
            onPoint={setPointed}
        />
    );

    return (
        <div className="hike" data-map={followsStory ? "side" : "top"}>
            <div ref={storyRef} className="hike-story">
                {!followsStory && map}
                <Page>
                    <Stack gap={36}>
                        <Stack gap={24}>
                            <Stack gap={8}>
                                <Text kind="note">{describeDay(hike)}</Text>
                                <Text kind="reading">{hike.text}</Text>
                            </Stack>
                            <Stats>
                                <Stat name="Distance" value={`${hike.kilometers} km`} />
                                <Stat name="Climb" value={`${hike.climb} m`} />
                                <Stat name="Time" value={formatDuration(hike.minutes)} />
                            </Stats>
                            {!followsStory && heights}
                        </Stack>
                        <Timeline>
                            {moments.map(({ time, title, text, photos }, index) => (
                                <TimelineItem
                                    key={time}
                                    className="moment"
                                    time={time}
                                    title={title}
                                    note={text}
                                    isCurrent={index === active}
                                >
                                    {photos && <PhotoWall photos={photos} size="small" onOpen={setOpenedPhoto} />}
                                </TimelineItem>
                            ))}
                        </Timeline>
                    </Stack>
                </Page>
            </div>
            {followsStory && (
                <aside className="hike-side" aria-label="Route">
                    {map}
                    {heights}
                </aside>
            )}
            <FilePreview files={photosOf(hike)} openId={openedPhoto} onOpenIdChange={setOpenedPhoto} />
        </div>
    );
}

function findOpenMoment(story: HTMLElement): number | undefined {
    const items = [...story.querySelectorAll(".moment")];
    const isAtEnd = story.scrollTop + story.clientHeight >= story.scrollHeight - 2;
    if (isAtEnd && story.scrollTop > 0) {
        return items.length - 1;
    }

    const line = story.getBoundingClientRect().top + story.clientHeight * READING_LINE;
    const passed = items.filter((item) => item.getBoundingClientRect().top < line);
    return passed.length === 0 || story.scrollTop === 0 ? undefined : passed.length - 1;
}

function describeDay({ date, friends }: Hike): string {
    const day = date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
    return friends ? `${day}, with ${friends}` : day;
}

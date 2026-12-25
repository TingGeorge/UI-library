import { useState } from "react";
import { Icon } from "../../showcase/icons";
import { usePlace } from "../../showcase/usePlace";
import { AppShell, FilePreview, Page, PhotoWall, Section, SidebarItem, Text, useMediaQuery } from "../../src";
import { HIKES, photosOf } from "./data";
import { HikePage } from "./HikePage";
import { OverviewPage } from "./OverviewPage";
import { RouteMark } from "./RouteMark";

const PHOTOS = HIKES.flatMap(photosOf);

export function HikesApp() {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const isCovering = useMediaQuery("(max-width: 800px)");
    const place = usePlace();
    const hike = HIKES.find(({ id }) => id === place);
    const isPhotos = place === "photos";

    function open(id: string) {
        location.hash = id;
        if (isCovering) {
            setSidebarOpen(false);
        }
    }

    return (
        <AppShell
            isSidebarOpen={sidebarOpen}
            onSidebarOpenChange={setSidebarOpen}
            windowControls={
                <div className="lights" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                </div>
            }
            sidebar={
                <>
                    <SidebarItem icon={<Icon name="chart" />} isSelected={!hike && !isPhotos} onClick={() => open("")}>
                        Overview
                    </SidebarItem>
                    <SidebarItem icon={<Icon name="image" />} isSelected={isPhotos} onClick={() => open("photos")}>
                        Photos
                    </SidebarItem>
                    <Section title="2026">
                        {HIKES.map((item) => (
                            <SidebarItem
                                key={item.id}
                                icon={<RouteMark hike={item} />}
                                isSelected={item === hike}
                                onClick={() => open(item.id)}
                            >
                                {item.name}
                            </SidebarItem>
                        ))}
                    </Section>
                </>
            }
            header={
                <Text as="h1" kind="heading" isTruncated>
                    {hike?.name ?? (isPhotos ? "Photos" : "2026")}
                </Text>
            }
        >
            {hike && <HikePage key={hike.id} hike={hike} />}
            {isPhotos && <PhotosPage />}
            {!hike && !isPhotos && <OverviewPage onOpen={open} />}
        </AppShell>
    );
}

function PhotosPage() {
    const [opened, setOpened] = useState<string>();

    return (
        <Page width="wide">
            <PhotoWall photos={PHOTOS} onOpen={setOpened} />
            <FilePreview files={PHOTOS} openId={opened} onOpenIdChange={setOpened} />
        </Page>
    );
}

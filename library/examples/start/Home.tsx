import { useState } from "react";
import { Icon } from "../../showcase/icons";
import { AppShell, Avatar, Button, EmptyState, Page, SidebarItem, Stack, Text } from "../../src";
import { NEEDS, type Profile } from "./Setup";

type HomeProps = {
    profile: Profile;
    onStartOver: () => void;
};

/** What the answers lead to: only the pages that were asked for. */
export function Home({ profile, onStartOver }: HomeProps) {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const firstName = profile.name.trim().split(" ")[0];
    const pages = NEEDS.filter(({ name }) => profile.needs.includes(name));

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
                    <SidebarItem icon={<Icon name="inbox" />} isSelected>
                        Today
                    </SidebarItem>
                    {pages.map(({ name, icon }) => (
                        <SidebarItem key={name} icon={<Icon name={icon} />}>
                            {name}
                        </SidebarItem>
                    ))}
                    {firstName && (
                        <Stack className="me" direction="row" gap={8}>
                            <Avatar name={profile.name} image={profile.photo} size="small" />
                            <Text kind="note" isTruncated>
                                {profile.name}
                            </Text>
                        </Stack>
                    )}
                </>
            }
            header={
                <Text as="h1" kind="heading">
                    Today
                </Text>
            }
        >
            <Page>
                <EmptyState
                    icon={<Icon name="map" />}
                    title={firstName ? `You are all set, ${firstName}` : "You are all set"}
                    note="Write your first note, or look around."
                >
                    <Button variant="outlined" onClick={onStartOver}>
                        See the start again
                    </Button>
                </EmptyState>
            </Page>
        </AppShell>
    );
}

import { type FocusEvent, useState } from "react";
import {
    AppShell,
    Page,
    Section,
    Select,
    SettingRow,
    SidebarItem,
    Stack,
    Switch,
    Text,
    TextField,
} from "../../src";
import { Icon, type IconName } from "../../showcase/icons";

type Setting = {
    id: string;
    name: string;
    note?: string;
    /** This setting only works while the named one is on. */
    needs?: string;
    /** Shows a select in place of the switch. The first one is chosen at the start. */
    options?: string[];
};

type SettingsGroup = {
    name: string;
    icon: IconName;
    groups: {
        title: string;
        settings: Setting[];
    }[];
};

const SECTIONS: SettingsGroup[] = [
    {
        name: "General",
        icon: "sliders",
        groups: [
            {
                title: "Language and date",
                settings: [
                    { id: "language", name: "Language", options: ["English", "Français", "Español"] },
                    { id: "weekStart", name: "Week starts on", options: ["Monday", "Sunday"] },
                ],
            },
            {
                title: "Startup",
                settings: [
                    { id: "openAtLogin", name: "Open at login" },
                    { id: "restore", name: "Reopen last view", note: "Pick up at the chat or calendar you left." },
                ],
            },
            {
                title: "Sidebar",
                settings: [
                    { id: "sidebarIcons", name: "Show icons" },
                    { id: "sidebarRecent", name: "Show recent chats", note: "When off, only New and Search stay." },
                ],
            },
        ],
    },
    {
        name: "Notifications",
        icon: "bell",
        groups: [
            {
                title: "Alerts",
                settings: [
                    { id: "notify", name: "Allow notifications", note: "When off, nothing below will alert you." },
                    { id: "notifyEvent", name: "Remind me before events", needs: "notify" },
                    {
                        id: "notifyBefore",
                        name: "How early",
                        needs: "notifyEvent",
                        options: ["5 minutes", "10 minutes", "30 minutes", "1 hour"],
                    },
                    { id: "notifyReply", name: "Notify me when a reply is ready", needs: "notify" },
                    { id: "notifySound", name: "Play a sound", needs: "notify" },
                ],
            },
        ],
    },
    {
        name: "Account",
        icon: "person",
        groups: [
            {
                title: "Data",
                settings: [
                    {
                        id: "sync",
                        name: "Sync between devices",
                        note: "Keeps chats, events and settings the same everywhere.",
                    },
                    {
                        id: "usage",
                        name: "Share usage data",
                        note: "Only counts which features are used, never your content.",
                    },
                ],
            },
        ],
    },
];

const ON_BY_DEFAULT = ["restore", "sidebarIcons", "sidebarRecent", "notify", "notifyEvent", "sync"];

export function SettingsPage() {
    const [current, setCurrent] = useState(0);
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [switchedOn, setSwitchedOn] = useState(() => new Set(ON_BY_DEFAULT));

    function show(index: number) {
        setCurrent(index);
        if (matchMedia("(max-width: 800px)").matches) {
            setSidebarOpen(false);
        }
    }

    function change(id: string, isOn: boolean) {
        const next = new Set(switchedOn);
        if (isOn) {
            next.add(id);
        } else {
            next.delete(id);
        }
        setSwitchedOn(next);
    }

    function isAvailable(needs: string | undefined): boolean {
        if (needs === undefined) {
            return true;
        }

        const parent = SECTIONS.flatMap(({ groups }) => groups)
            .flatMap(({ settings }) => settings)
            .find(({ id }) => id === needs);
        return switchedOn.has(needs) && isAvailable(parent?.needs);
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
            sidebar={SECTIONS.map(({ name, icon }, index) => (
                <SidebarItem
                    key={name}
                    icon={<Icon name={icon} />}
                    isSelected={index === current}
                    onClick={() => show(index)}
                >
                    {name}
                </SidebarItem>
            ))}
            header={
                <Text as="h1" kind="heading">
                    {SECTIONS[current].name}
                </Text>
            }
        >
            {/* Every section stays mounted, so its choices survive a look at another one */}
            {SECTIONS.map((section, index) => (
                <Page key={section.name} width="narrow" hidden={index !== current}>
                    <Stack gap={36}>
                        {section.name === "Account" && <Profile />}
                        {section.groups.map(({ title, settings }) => (
                            <Section key={title} title={title}>
                                {settings.map(({ id, name, note, needs, options }) => (
                                    <SettingRow key={id} name={name} note={note}>
                                        {options ? (
                                            <Select disabled={!isAvailable(needs)}>
                                                {options.map((option) => (
                                                    <option key={option}>{option}</option>
                                                ))}
                                            </Select>
                                        ) : (
                                            <Switch
                                                checked={switchedOn.has(id)}
                                                disabled={!isAvailable(needs)}
                                                onChange={(isOn) => change(id, isOn)}
                                            />
                                        )}
                                    </SettingRow>
                                ))}
                            </Section>
                        ))}
                    </Stack>
                </Page>
            ))}
        </AppShell>
    );
}

function Profile() {
    const [email, setEmail] = useState("hello@example.com");
    const [emailError, setEmailError] = useState<string>();

    // Checked after leaving the field, so half-typed text is not called wrong
    function checkEmail(event: FocusEvent<HTMLInputElement>) {
        const isValid = event.target.validity.valid;
        setEmailError(isValid ? undefined : "Enter a full email address, such as name@example.com.");
    }

    return (
        <Section title="Profile">
            <TextField label="Name" placeholder="The name others see" autoComplete="off" />
            <TextField
                label="Email"
                type="email"
                required
                autoComplete="off"
                note="Used to sign in and receive notifications."
                error={emailError}
                value={email}
                onChange={(value) => {
                    setEmail(value);
                    setEmailError(undefined);
                }}
                onBlur={checkEmail}
            />
            <TextField label="Account ID" value="FW-20418" disabled note="Set by the system. You can't change it." />
        </Section>
    );
}

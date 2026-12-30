import { type ReactNode, useState } from "react";
import {
    Button,
    ButtonGroup,
    Checkbox,
    Composer,
    ConfirmDialog,
    DatePicker,
    Dialog,
    EmptyState,
    FloatingPanel,
    Loading,
    Menu,
    MiniCalendar,
    Notice,
    Progress,
    RadioGroup,
    SearchDialog,
    SearchField,
    SearchSelect,
    SegmentedControl,
    Select,
    SidebarItem,
    Skeleton,
    Stack,
    Switch,
    Tag,
    TagField,
    Text,
    TextArea,
    TextField,
    Toast,
    ToastRegion,
} from "../src";
import { Icon } from "./icons";
import { PinButton } from "./PinButton";

function doNothing() {}

const COLORS = [
    ["--ui-ink", "Main text"],
    ["--ui-ink-soft", "Sidebar text"],
    ["--ui-muted", "Secondary text"],
    ["--ui-disabled", "Disabled"],
    ["--ui-surface", "Panel"],
    ["--ui-rail", "Sidebar background"],
    ["--ui-hover-rail", "Sidebar hover"],
    ["--ui-hover", "Hover and selected"],
    ["--ui-pressed", "Pressed"],
    ["--ui-line", "Dividers"],
    ["--ui-outline", "Frames"],
    ["--ui-focus", "Keyboard focus"],
    ["--ui-danger", "Error"],
];

const TEXT_SIZES = [
    ["--ui-text-title", "Page title"],
    ["--ui-text-body", "Body and sidebar"],
    ["--ui-text-control", "Buttons"],
    ["--ui-text-small", "Small notes"],
];

export function Example({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
    return (
        <section>
            <h2>{title}</h2>
            {note && <p>{note}</p>}
            <div className="example">{children}</div>
        </section>
    );
}

function tokenValue(name: string) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

/** Two codes when the colour changes in the dark theme: first light, then dark. */
function colorCodes(name: string) {
    const codes = tokenValue(name).match(/#[0-9a-f]+/gi) ?? [];
    return codes.join(" · ");
}

export function TokenPage() {
    return (
        <>
            <Example title="Colors">
                <ul className="colors">
                    {COLORS.map(([token, use]) => (
                        <li key={token}>
                            <i style={{ background: `var(${token})` }} />
                            <span>{use}</span>
                            <code>{colorCodes(token)}</code>
                        </li>
                    ))}
                </ul>
            </Example>
            <Example title="Text sizes">
                <ul className="sizes">
                    {TEXT_SIZES.map(([token, use]) => (
                        <li key={token}>
                            <span style={{ fontSize: `var(${token})` }}>{use}</span>
                            <code>{tokenValue(token)}</code>
                        </li>
                    ))}
                </ul>
            </Example>
            <Example
                title="Corners and shadows"
                note="Outer radius = inner radius + padding + border, so the two curves stay parallel."
            >
                <div className="radius" style={{ borderRadius: "calc(var(--ui-radius-control) * var(--ui-corner-scale))" }}>
                    Button 7
                </div>
                <div className="radius" style={{ borderRadius: "calc(var(--ui-radius-panel) * var(--ui-corner-scale))" }}>
                    Panel 10
                </div>
                <FloatingPanel className="radius">Floating 14</FloatingPanel>
            </Example>
        </>
    );
}

export function ButtonPage() {
    const [isPinned, setIsPinned] = useState(true);

    return (
        <>
            <Example title="Icons" note="No background until you hover.">
                <Button icon={<Icon name="compose" />} aria-label="New" />
                <Button icon={<Icon name="search" />} aria-label="Search" />
                <Button icon={<Icon name="pin" />} aria-label="Pin" disabled />
            </Example>
            <Example title="Tooltip" note="Shows after half a second and names buttons that are only an icon.">
                <Button icon={<Icon name="trash" />} aria-label="Delete" tooltip="Delete" />
                <Button icon={<Icon name="compose" />} aria-label="New" tooltip="New" />
            </Example>
            <Example title="Stays on" note="The icon fills while it is on. Press again to turn it off.">
                <PinButton pinned={isPinned} onChange={setIsPinned} />
            </Example>
            <Example title="Outlined">
                <Button variant="outlined">Today</Button>
                <Button variant="outlined" icon={<Icon name="plus" />}>
                    New event
                </Button>
                <Button variant="outlined" disabled>
                    Disabled
                </Button>
            </Example>
            <Example title="Primary action" note="At most one per screen.">
                <Button variant="primary" icon={<Icon name="send" />} aria-label="Send" />
                <Button variant="primary">Save</Button>
                <Button variant="primary" icon={<Icon name="send" />} aria-label="Send" disabled />
            </Example>
            <Example title="Full width" note="As wide as its container, for the bottom of a panel or a small form.">
                <div className="fields">
                    <Button variant="primary" isWide>
                        Continue
                    </Button>
                </div>
            </Example>
            <Example title="Destructive action" note="For things that cannot be undone.">
                <Button variant="danger">Delete</Button>
            </Example>
            <Example title="Button group" note="Two buttons for the two directions of one action.">
                <ButtonGroup aria-label="Change week">
                    <Button icon={<Icon name="arrow" />} aria-label="Previous week" />
                    <Button icon={<Icon name="arrowRight" />} aria-label="Next week" />
                </ButtonGroup>
            </Example>
        </>
    );
}

export function SwitchPage() {
    return (
        <Example title="Off, on, disabled" note="Takes effect at once, without a Save button.">
            <Switch aria-label="Off" />
            <Switch aria-label="On" defaultChecked />
            <Switch aria-label="Off, disabled" disabled />
            <Switch aria-label="On, disabled" defaultChecked disabled />
        </Example>
    );
}

const CHATS = [
    { title: "Today", names: ["East coast color ideas", "Weekend walk in Tainan"] },
    { title: "Yesterday", names: ["Type for the studio", "Interview outline"] },
    { title: "Past 7 days", names: ["Map of small bookshops", "Recordings from the beach"] },
];

function AppSearch() {
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState("");
    const groups = CHATS.map(({ title, names }) => ({
        title,
        items: names
            .filter((name) => name.toLowerCase().includes(query.trim().toLowerCase()))
            .map((name) => ({ id: name, name })),
    }));

    function open() {
        setQuery("");
        setIsOpen(true);
    }

    return (
        <>
            <div className="rail">
                <SidebarItem icon={<Icon name="search" />} shortcut="⌘ K" onClick={open}>
                    Search chats
                </SidebarItem>
            </div>
            <SearchDialog
                aria-label="Search chats"
                isOpen={isOpen}
                onClose={() => setIsOpen(false)}
                value={query}
                onChange={setQuery}
                groups={groups}
                onOpen={() => {}}
            />
        </>
    );
}

export function TextFieldPage() {
    const [query, setQuery] = useState("interview");
    const [languages, setLanguages] = useState(["zh", "ja"]);
    const [people, setPeople] = useState<string[]>([]);

    return (
        <>
            <Example title="Normal, error, read-only" note="Checks when you leave the field, never while you type.">
                <div className="fields">
                    <TextField label="Name" placeholder="The name others see" note="You can change it later." />
                    <TextField label="Email" defaultValue="hello" error="Enter a full email address." />
                    <TextField
                        label="Account ID"
                        value="FW-20418"
                        disabled
                        note="Set by the system. You can't change it."
                    />
                </div>
            </Example>
            <Example title="Several lines" note="Grows with the text and scrolls after about nine lines.">
                <div className="fields">
                    <TextArea label="Notes" placeholder="Add details or links" />
                </div>
            </Example>
            <Example
                title="Several values in one field"
                note="For people, tags or topics. Type to find, Enter to add, Backspace to remove the last one."
            >
                <div className="fields">
                    <TagField label="Languages" options={LANGUAGES} value={languages} onChange={setLanguages} />
                    <TagField
                        label="To"
                        placeholder="Name or address"
                        note="Other addresses work too."
                        options={PEOPLE}
                        value={people}
                        onChange={setPeople}
                        isOpenToNew
                    />
                </div>
            </Example>
            <Example
                title="Search the whole app"
                note="Only a row or a button until you open it. Choose with the arrow keys and Enter."
            >
                <AppSearch />
            </Example>
            <Example
                title="Search field"
                note="Always visible, to filter the list in front of you, for example above a table."
            >
                <SearchField aria-label="Search tasks" value={query} onChange={setQuery} />
            </Example>
        </>
    );
}

const PEOPLE = [
    { value: "ida@example.com", label: "Ida Moreau", note: "ida@example.com" },
    { value: "tomas@example.com", label: "Tomas Reed", note: "tomas@example.com" },
];

const LANGUAGES = [
    { value: "zh", label: "Chinese", note: "中文" },
    { value: "nl", label: "Dutch", note: "Nederlands" },
    { value: "en", label: "English" },
    { value: "fr", label: "French", note: "Français" },
    { value: "de", label: "German", note: "Deutsch" },
    { value: "it", label: "Italian", note: "Italiano" },
    { value: "ja", label: "Japanese", note: "日本語" },
    { value: "ko", label: "Korean", note: "한국어" },
    { value: "pt", label: "Portuguese", note: "Português" },
    { value: "es", label: "Spanish", note: "Español" },
    { value: "sv", label: "Swedish", note: "Svenska" },
];

function MessageWithChoice({ variant }: { variant?: "outlined" }) {
    const [text, setText] = useState("");

    return (
        <Composer
            value={text}
            onChange={setText}
            onSend={() => setText("")}
            placeholder="Write a note…"
            tools={
                <Select aria-label="Topic" variant={variant}>
                    <option>Ideas</option>
                    <option>Work</option>
                    <option>Personal</option>
                </Select>
            }
        />
    );
}

export function SelectPage() {
    const [language, setLanguage] = useState<string>();

    return (
        <>
            <Example
                title="Normal, disabled"
                note="Opens in the same floating panel as a menu. The chosen option has a check mark."
            >
                <Select aria-label="Language">
                    <option>English</option>
                    <option>Français</option>
                    <option>Español</option>
                </Select>
                <Select aria-label="How early" disabled>
                    <option>5 minutes</option>
                </Select>
            </Example>
            <Example
                title="Only words"
                note="No frame and no arrow, with a background on hover. For places that should stay quiet."
            >
                <Select aria-label="Topic" variant="plain">
                    <option>Ideas</option>
                    <option>Work</option>
                    <option>Personal</option>
                </Select>
            </Example>
            <Example
                title="Inside a message box"
                note="The first is the default, only words. The app can add a frame to make it stand out."
            >
                <div className="cards">
                    <MessageWithChoice />
                    <MessageWithChoice variant="outlined" />
                </div>
            </Example>
            <Example
                title="Type to find"
                note="For long lists. It searches the gray words too. Choose with the arrow keys and Enter."
            >
                <SearchSelect
                    aria-label="Language to learn"
                    placeholder="Choose a language"
                    options={LANGUAGES}
                    value={language}
                    onChange={setLanguage}
                    style={{ width: 240 }}
                />
            </Example>
        </>
    );
}

export function SegmentedControlPage() {
    const [view, setView] = useState("week");

    return (
        <Example title="Two views" note="Different views of the same content, one at a time.">
            <SegmentedControl
                aria-label="View"
                options={[
                    { value: "week", label: "Week" },
                    { value: "day", label: "Day" },
                ]}
                value={view}
                onChange={setView}
            />
        </Example>
    );
}

export function CheckboxPage() {
    const [priority, setPriority] = useState("normal");

    return (
        <>
            <Example title="Normal" note="Check as many as you like. Clicking the label works too.">
                <div className="rail">
                    <Checkbox defaultChecked>Checked</Checkbox>
                    <Checkbox>Not checked</Checkbox>
                    <Checkbox defaultChecked disabled>
                        Disabled
                    </Checkbox>
                </div>
            </Example>
            <Example title="Categories" note="The color follows the category.">
                <div className="rail">
                    <Checkbox color="#5992db" defaultChecked>
                        Team meetings
                    </Checkbox>
                    <Checkbox color="#42a28d" defaultChecked>
                        Focus time
                    </Checkbox>
                    <Checkbox color="#e49950" defaultChecked>
                        Social
                    </Checkbox>
                    <Checkbox color="#9672cf" defaultChecked>
                        Personal
                    </Checkbox>
                </div>
            </Example>
            <Example title="Radio group" note="One choice, with every option in view.">
                <RadioGroup
                    aria-label="Priority"
                    options={[
                        { value: "high", label: "High" },
                        { value: "normal", label: "Normal" },
                        { value: "low", label: "Low" },
                    ]}
                    value={priority}
                    onChange={setPriority}
                />
            </Example>
        </>
    );
}

export function MiniCalendarPage() {
    const [date, setDate] = useState(() => new Date());
    const [due, setDue] = useState<Date | undefined>(() => new Date());

    return (
        <>
            <Example title="Pick a day" note="Every month has six rows, so the height never changes.">
                <div className="calendar">
                    <MiniCalendar value={date} onChange={setDate} />
                </div>
                <Button variant="outlined" onClick={() => setDate(new Date())}>
                    Today
                </Button>
            </Example>
            <Example title="Date picker" note="Opens the same small calendar and closes after a choice.">
                <DatePicker aria-label="Date" value={due} onChange={setDue} />
            </Example>
        </>
    );
}

export function StatusPage() {
    const [done, setDone] = useState(2);
    const [toastId, setToastId] = useState(0);
    const [isSavedShown, setIsSavedShown] = useState(true);

    return (
        <>
            <Example
                title="Toast"
                note="Leaves after 6 seconds, and waits while the pointer or the keyboard is on it. The button, the text and the time can change."
            >
                <Button variant="outlined" onClick={() => setToastId(toastId + 1)}>
                    Delete a task
                </Button>
            </Example>
            <Example
                title="Notice on the page"
                note="Stays until the problem is solved. The title, the buttons and the close button are optional."
            >
                <Stack className="wide">
                    <Notice>Meet in a public place, and look at the item before you pay.</Notice>
                    <Notice tone="warning" actions={<Button variant="outlined">Try again</Button>}>
                        You're offline. Prices may have changed.
                    </Notice>
                    <Notice
                        tone="danger"
                        title="Payment failed"
                        actions={<Button variant="outlined">Use another card</Button>}
                    >
                        Your bank said no. You have not paid anything.
                    </Notice>
                    {isSavedShown && (
                        <Notice tone="success" onClose={() => setIsSavedShown(false)}>
                            Everything is saved.
                        </Notice>
                    )}
                </Stack>
            </Example>
            <Example
                title="Loading"
                note="Holds the space so nothing jumps. Lines, blocks and circles, arranged like the app."
            >
                <Loading className="wide">
                    <Stack direction="row" gap={12}>
                        <Skeleton shape="circle" height={44} />
                        <Stack gap={0}>
                            <Text kind="heading">
                                <Skeleton width={120} />
                            </Text>
                            <Text kind="note">
                                <Skeleton width={210} />
                            </Text>
                        </Stack>
                    </Stack>
                    <Skeleton shape="box" width="100%" height={120} style={{ marginTop: 16 }} />
                </Loading>
            </Example>
            <Example title="Tags" note="A soft background with text of the same color.">
                <Tag color="#d4373c">Priority</Tag>
                <Tag color="#5992db">Product redesign</Tag>
                <Tag color="#e49950">Marketing</Tag>
                <Tag color="#42a28d">User interviews</Tag>
                <Tag color="#9672cf">Personal</Tag>
            </Example>
            <Example title="Progress" note="A number and a bar together.">
                <Progress label="Done" value={done} max={5} />
                <Button variant="outlined" onClick={() => setDone((done + 1) % 6)}>
                    Complete one more
                </Button>
            </Example>
            <Example
                title="Progress, full width"
                note="Turns red over the limit. The words next to it should say so too."
            >
                <div className="fields">
                    <Progress label="Storage" value={12} max={20} text="12 of 20 GB used" isWide />
                    <Progress label="Eating out" value={221} max={200} text="$21 over the budget" isWide />
                </div>
            </Example>
            <Example
                title="Empty state"
                note="Says why it is empty and what to do next. Use the small size inside a pane, a card or a panel."
            >
                <EmptyState
                    size="small"
                    icon={<Icon name="check" />}
                    title="No tasks here"
                    note="Type above and press Enter to add one."
                />
            </Example>
            <ToastRegion>
                {toastId > 0 && (
                    <Toast
                        key={toastId}
                        message="Deleted “Edit the new homepage copy”"
                        onAction={() => setToastId(0)}
                        onClose={() => setToastId(0)}
                    />
                )}
            </ToastRegion>
        </>
    );
}

export function SidebarItemPage() {
    const [selected, setSelected] = useState("East coast color ideas");
    const names = [
        "East coast color ideas",
        "Half-day walk in Tainan",
        "A very long name that does not fit in the sidebar and ends with dots",
    ];

    return (
        <Example title="Normal, selected, too long" note="30 high, 3 apart.">
            <div className="rail">
                <SidebarItem icon={<Icon name="compose" />}>New chat</SidebarItem>
                <SidebarItem icon={<Icon name="search" />} shortcut="⌘ K">
                    Search chats
                </SidebarItem>
                {names.map((name) => (
                    <SidebarItem
                        key={name}
                        isSelected={name === selected}
                        onClick={() => setSelected(name)}
                    >
                        {name}
                    </SidebarItem>
                ))}
            </div>
        </Example>
    );
}

export function FloatingPage() {
    const [opened, setOpened] = useState<"text" | "list" | "form" | "confirm" | null>(null);
    const [areSizesShown, setAreSizesShown] = useState(true);
    const [name, setName] = useState("Annual budget");

    function close() {
        setOpened(null);
    }

    return (
        <>
            <Example title="Menu">
                <FloatingPanel className="menu">
                    <SidebarItem icon={<Icon name="drop" />}>Website colors</SidebarItem>
                    <SidebarItem icon={<Icon name="code" />}>CSS variables</SidebarItem>
                </FloatingPanel>
            </Example>
            <Example
                title="More menu"
                note="Click “⋯” to open it, and click outside or press Esc to close it. Destructive actions are red."
            >
                <Menu
                    aria-label="More"
                    items={[
                        { label: "Move to tomorrow", icon: <Icon name="arrowRight" />, onClick: doNothing },
                        { label: "Make priority", icon: <Icon name="flag" />, onClick: doNothing },
                        { label: "Delete", icon: <Icon name="trash" />, variant: "danger", onClick: doNothing },
                    ]}
                />
            </Example>
            <Example
                title="Menu with groups"
                note="A line between groups, a tick for what is on, gray for what cannot be used now, and the keys that do the same."
            >
                <Menu
                    aria-label="More for this file"
                    tooltip="More"
                    items={[
                        { label: "Rename", icon: <Icon name="compose" />, onClick: doNothing },
                        { label: "Duplicate", icon: <Icon name="layers" />, shortcut: "⌘ D", onClick: doNothing },
                        "divider",
                        {
                            label: "Show sizes",
                            icon: <Icon name="rows" />,
                            isChecked: areSizesShown,
                            onClick: () => setAreSizesShown(!areSizesShown),
                        },
                        { label: "Move", icon: <Icon name="folder" />, isDisabled: true, onClick: doNothing },
                        "divider",
                        { label: "Delete", icon: <Icon name="trash" />, variant: "danger", onClick: doNothing },
                    ]}
                />
            </Example>
            <Example
                title="Dialog"
                note="Closes with Esc or a click outside. A form can ignore the click outside, so nothing typed gets lost."
            >
                <Button variant="outlined" onClick={() => setOpened("text")}>
                    Text
                </Button>
                <Button variant="outlined" onClick={() => setOpened("list")}>
                    List
                </Button>
                <Button variant="outlined" onClick={() => setOpened("form")}>
                    Form
                </Button>
            </Example>
            <Example
                title="Confirm dialog"
                note="Red by default, for things that cannot be undone. The words and the color can change."
            >
                <Button variant="outlined" onClick={() => setOpened("confirm")}>
                    Clear all
                </Button>
            </Example>
            <ConfirmDialog
                title="Clear all completed tasks?"
                note="3 tasks will be deleted. This can't be undone."
                confirmLabel="Clear"
                isOpen={opened === "confirm"}
                onConfirm={close}
                onClose={close}
            />
            <Dialog isOpen={opened === "text"} onClose={close} aria-label="Weekly meeting">
                <Button
                    className="dialog-close"
                    icon={<Icon name="close" />}
                    aria-label="Close"
                    onClick={close}
                />
                <h3>Weekly meeting</h3>
                <p>Monday, December 21, 09:00 – 10:00</p>
                <p>Room A</p>
            </Dialog>
            <Dialog isOpen={opened === "form"} onClose={close} isClickOutsideIgnored aria-label="Rename">
                <Stack gap={16}>
                    <TextField label="Name" value={name} onChange={setName} />
                    <Stack direction="row" gap={8} justify="end">
                        <Button variant="outlined" onClick={close}>
                            Cancel
                        </Button>
                        <Button variant="primary" onClick={close}>
                            Save
                        </Button>
                    </Stack>
                </Stack>
            </Dialog>
            <Dialog isOpen={opened === "list"} onClose={close} contentKind="list" aria-label="Choose a chat">
                <SidebarItem onClick={close}>East coast color ideas</SidebarItem>
                <SidebarItem onClick={close}>Half-day walk in Tainan</SidebarItem>
            </Dialog>
        </>
    );
}

export function ShellPage() {
    return (
        <section>
            <h2>This whole screen is the app shell</h2>
            <p>A quiet sidebar and a panel with a thin frame and round corners.</p>
            <p>The button at the top left folds the sidebar. In a narrow window the sidebar lies over the page.</p>
        </section>
    );
}

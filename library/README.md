# Guide

Build an app from finished components, and it looks consistent by itself. For anything that is missing, follow the [design guide](DESIGN.md).

| You want to | See |
|---|---|
| Install the library and start writing | Sections 1 and 2 |
| Find the right component | Section 3 |
| See the options of a component | Your editor shows them. You can also read `src/`: [index.ts](src/index.ts) lists the file of every component |
| Make a real Mac app | Section 5 |
| Make something the library does not have | [DESIGN.md](DESIGN.md) |

## 1. Installation

You need React 19.2 or newer, and a bundler that handles CSS, such as Vite.

```bash
bun add ui-library@../UI-library/library/releases/ui-library-0.1.22.tgz
```

**Bun's own CSS bundler does not work yet.** It rewrites `light-dark()` and drops the styles of selects. Use Vite, or serve `dist/index.css` as it is.

Use the real path on your computer and the newest file in `releases/`. When that folder is missing, run `bun install`, `bun run build` and `bun pm pack --destination releases` in `library/`. **To update, run the same line** and restart the development server. Keep `ui-library@` in front, or two versions stay installed.

**An update does not break your app** as long as the first two numbers stay the same, such as from 0.1.19 to 0.1.22. Names and options that worked keep working, and your editor crosses out the ones that have a better replacement. Classes that start with `ui-` and the HTML inside a component can change at any time.

The import sets the font, the text color and the background. The CSS of your app only picks one main color:

```css
:root { --ui-accent: #5b8570; }
```

**Light and dark.** Without anything, an app is light. Set the theme on the `html` element:

| You want | Write |
|---|---|
| Always dark | `<html data-theme="dark">` |
| The same as the computer | `<html data-theme="system">` |
| A choice in the app | `document.documentElement.dataset.theme = "dark"`, and save it yourself |

The main color stays the same line of CSS. In dark it gets lighter by itself where it has to. Colors that the app writes itself need two values: `light-dark(#f4f4ef, #232422)`.

## 2. Start here

Paste this for a sidebar, a header and a page with a list.

```tsx
import { useState } from "react";
import { AppShell, Button, ItemList, ItemRow, Page, Section, SidebarItem, Text } from "ui-library";

const LISTS = ["Books", "Films"];

export function App() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [list, setList] = useState(LISTS[0]);

    return (
        <AppShell
            isSidebarOpen={isSidebarOpen}
            onSidebarOpenChange={setIsSidebarOpen}
            sidebar={LISTS.map((name) => (
                <SidebarItem key={name} isSelected={name === list} onClick={() => setList(name)}>
                    {name}
                </SidebarItem>
            ))}
            header={
                <Text as="h1" kind="heading" isTruncated>
                    {list}
                </Text>
            }
        >
            <Page>
                <Section title="Next" titleKind="heading" actions={<Button variant="primary">Add</Button>}>
                    <ItemList>
                        <ItemRow name="The Left Hand of Darkness" note="Ursula K. Le Guin">
                            <Button variant="outlined">Done</Button>
                        </ItemRow>
                    </ItemList>
                </Section>
            </Page>
        </AppShell>
    );
}
```

`AppShell` fills the window by itself. To put buttons at the right of the header, wrap them in `<div style={{ marginLeft: "auto" }}>`. An app without a sidebar can start from `Page`.

- At 800 px and below, the sidebar lies over the page and closes after a click on a `SidebarItem`. For other buttons in it, such as “+”, and for dialogs, set `isSidebarOpen` to `false` yourself. Put dialogs at the end of `AppShell`, not in the sidebar.
- **For a page one level deeper**, pass `onBack`, and the header starts with a back button. On a phone it replaces the sidebar button.
- **For a bar that always stays at the bottom**, such as a player, use `footer`.

**The names follow one pattern.** Learn these and you can guess the rest:

| Meaning | Name |
|---|---|
| The current value, and when it changes | `value` and `onChange`, which gives the new value, not an event. Checkboxes and switches use `checked` |
| Whether it is open, and when it closes | `isOpen` and `onClose` |
| Which one is open or selected | `openId` and `selectedId`, with `onOpenIdChange` and `onSelectedIdChange` |
| A title, a name, the text on a button, an explanation | `title`, `name`, `label`, `note` |
| Buttons at the side | `actions` |
| Look and size | `variant`, `size` |

The app keeps every current value in `useState`. Components only show it and report changes.

**Putting parts together**

- **Set distances with the `gap` of `Stack`**, not with margins. The default is 12, and `gap={0}` suits things with their own height, such as `ItemList`. Use 12 or 16 between related things, 24 between groups and 36 between parts of a page.
- **Set text with the `kind` of `Text`**, not with your own sizes.
- **Common icons** are in `<Icon name="close" />`, along with `calendar`, `dots`, `down`, `grip`, `mic`, `minus`, `next`, `pause`, `plus`, `previous`, `search`, `send`, `sliders`, `spark` (AI) and `stop`. **Bring the others yourself.** Lines are enough, because width and color are set for you: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>`.
- A button with only an icon needs an `aria-label` and a `tooltip`.
- Do not change classes that start with `ui-`. You can set `--ui-accent`, and `--ui-cursor: pointer` for websites that want the hand cursor.

## 3. Which component to use

**Layout**

| Component | Use |
|---|---|
| `AppShell`, `SidebarItem` | The frame of an app and a row in its sidebar. `windowControls` leaves room for the Mac window buttons |
| `FocusShell`, `FocusScreen` | A narrow screen (360 wide) without a sidebar that asks one thing at a time: welcome, sign-in, setup |
| `FullView` | One task that fills the window: practice, cooking, focused writing. It replaces `AppShell`, and the buttons in `footer` do not move |
| `Page` | A centered page. `width` is `narrow`, `normal` or `wide` |
| `Panes`, `Pane` | Splits the window into columns that scroll on their own, for lists with content and for conversations. Example in section 4 |
| `Section` | A part with a title. Works in the sidebar too |
| `Stack` | Arranges things in a column or a row and sets the distance |
| `Card` | A framed part with a title. Pass `onOpen` to make the whole card clickable |
| `Fold` | One line that opens to show details |
| `SidePanel` | Details at the right without leaving the page |
| `Divider` | A dividing line, with or without words in the middle |
| `Breadcrumbs` | The path above this page, to go back |
| `Mist` | A soft gradient, only for screens such as a welcome page |

**Actions and choices**

| Component | Use |
|---|---|
| `Button`, `ButtonGroup` | Buttons. `primary` for the main action, `outlined` or nothing for others, `danger` for deleting. Add `aria-pressed` when it stays on |
| `Menu` | Opens a list of actions. Shows “⋯” by default. `"divider"` between two actions makes groups. An action can have `isChecked`, `isDisabled` and `shortcut`, which only shows the keys |
| `Checkbox`, `Switch` | A check box, and a switch that takes effect at once |
| `SegmentedControl` | Another view of the same content, with 2 to 4 short options |
| `RadioGroup` | One of a few options, all visible. For longer ones use `direction="column"` |
| `Select`, `SearchSelect` | One of many options. There are two looks: `variant="outlined"` has a frame and an arrow, and `variant="plain"` is only words. Without it, a `Composer` shows `plain` and every other place `outlined`. Use `SearchSelect` to type and find |
| `Slider`, `RangeSlider`, `NumberField` | A rough number, a range, and a small exact number. For values on both sides of zero pass `origin={0}`. For a name and a number add `isLabelShown` |
| `MiniCalendar`, `DatePicker` | A small calendar that is always visible, and a date that opens one |
| `Filters` | A set of filters on top, at the side or in one button |
| `SettingRow` | A row of settings: words on the left, a switch or a select on the right |
| `TagField` | Several values in one field: receivers, tags, topics. `isOpenToNew` allows values that are not in the list |
| `SelectionBar` | A bar at the bottom while several items are selected. Leave 88 below the page while it shows, so it does not cover the last row |
| `FloatingPanel` | The frame for a menu or panel you make yourself |

**Text input**

| Component | Use |
|---|---|
| `TextField`, `TextArea` | One line, and several lines that grow. Errors of a `TextField` go in `error` |
| `SearchDialog` | Searches the whole app. Until it opens there is only a `Search` row in the sidebar (add `shortcut="⌘ K"`) or an icon button. This is the default choice. When a name alone is not clear enough, a result can end with a gray `note`, such as the sender |
| `SearchField` | A search field that is always visible, to filter the list in front of you, for example above a table. It is 200 wide. To fill the space add `style={{ width: "100%" }}` |
| `Composer` | A message box. `files` and `addItems` add files, `tools` holds things like a choice of model, `onListeningChange` adds the microphone and `work` shows pause |
| `RequestField` | A line without a frame, to ask AI for something in a panel or a small card |

**Content**

| Component | Use |
|---|---|
| `Text` | All text. `kind` sets size and color |
| `Prose` | Long text with normal `h2`, `p`, `ul`, `a`, `blockquote`, `img` and `code` inside. For articles, notes, mail and AI answers |
| `Message` | One message in a conversation. `isOwn` puts it on the right, on gray |
| `ItemList`, `ItemRow` | A list to read row by row. See section 4 |
| `Table` | Several columns to compare, sort or select. Example in section 4 |
| `Timeline`, `TimelineItem` | Things in order of time |
| `CardGrid`, `PhotoCard` | To choose by photo |
| `PhotoWall` | A wall of photos. With `selectedIds` people can choose from it |
| `Stats`, `Stat` | A row of important numbers |
| `BarChart` | Compares a few amounts |
| `Avatar`, `AvatarGroup`, `Tag`, `Dot` | A person, several people, a small label and a category dot |
| `Rating`, `Stars`, `RatingBars`, `StarPicker` | A rating next to a name, five stars, the spread of ratings, and stars to give |
| `FileCard`, `FileList`, `FileName` | A file, a row of files, and a file name shortened in the middle |
| `FilePreview` | A photo or file over the page, with the next one a key away |
| `Quote` | A quoted passage |

**Feedback**

| Component | Use |
|---|---|
| `Toast`, `ToastRegion` | A message that leaves by itself and can offer Undo. The time waits while the pointer or the keyboard is on it |
| `Notice` | A message that stays on the page, such as offline or a failed payment |
| `ConfirmDialog` | Asks before something happens, such as deleting |
| `Dialog` | A window over the page. You fill it |
| `EmptyState` | Explains how to start when there is nothing yet. In small places use `size="small"` |
| `Loading`, `Skeleton` | Gray shapes until the content arrives |
| `Progress` | How much is done. `isWide` fills its container. Over `max` it turns red |
| `StatusMark`, `Steps` | The status of one thing, and a whole list of steps |

**AI**

| Component | Use |
|---|---|
| `WorkingText` | What is happening right now, with light moving across the words |
| `AskCard`, `ChoiceList` | AI stops to ask, with answers to click |
| `SummaryCard` | A summary by AI, with an optional Update |
| `CiteMark`, `SourceList` | The number of a source after a sentence, and the list of sources |
| `SelectionTools`, `RewriteMenu`, `ChangeReview` | Tools for selected text, a menu to rewrite it, and a comparison before replacing |
| `ChangedText` | Marks changed words. For things that are not running text, such as a recipe or a set of options, compare line by line with it |
| `TextPopup` | A floating panel that follows some text, for your own selection tools |

Helpers: `highlightText` marks words on the page, `sliceRange` takes a part of a range, `WordsProvider` replaces the built-in words, for example with another language (give your own list the type `Partial<Words>`, because updates add words), and `useMediaQuery` tells whether the window is wide enough.

## 4. Recipes

**Toasts.** Keep `ToastRegion` on the page all the time and add or remove the `Toast` inside. Give each message its own `key`, so its time starts again. Put it at the very end of `AppShell`, and it stays above bars and message boxes by itself. After Undo, the app also removes the toast.

If something can be undone, do it at once and offer Undo in a toast. Ask with `ConfirmDialog` only when it cannot be undone.

```tsx
<ToastRegion>
    {deletedName && (
        <Toast
            key={deletedName}
            message={`Deleted “${deletedName}”`}
            onAction={undoDelete}
            onClose={() => setDeletedName(undefined)}
        />
    )}
</ToastRegion>
```

**Dialogs and forms.** `Dialog` is only the frame. The title, the fields and the buttons are yours. Buttons go on the right, with the main one last. Wrap everything in a `form` so Enter submits it. When Enter should not submit, such as in mail, leave the `form` out. A `Select` has no label of its own, so put it in a `SettingRow`.

```tsx
<Dialog aria-label="Add a book" isOpen={isAdding} onClose={() => setIsAdding(false)}>
    <form onSubmit={addBook}>
        <Stack gap={16}>
            <Text as="h2" kind="title">
                Add a book
            </Text>
            <TextField label="Title" value={title} onChange={setTitle} />
            <SettingRow name="Shelf">
                <Select value={shelf} onChange={setShelf}>
                    <option>Living room</option>
                    <option>Bedroom</option>
                </Select>
            </SettingRow>
            <Stack direction="row" gap={8} justify="end">
                <Button variant="outlined" onClick={() => setIsAdding(false)}>
                    Cancel
                </Button>
                <Button variant="primary" type="submit">
                    Add
                </Button>
            </Stack>
        </Stack>
    </form>
</Dialog>
```

`addBook` receives the submit event, so call `event.preventDefault()` first.

- `onClose` also runs when the app itself sets `isOpen` to `false`, in `SidePanel` too. Only close it there and do nothing else.
- A closed form keeps half-typed text. To start empty each time, use `{isAdding && <AddForm />}` so the form exists only while it is open.
- A click outside closes a `Dialog`. For a form, add `isClickOutsideIgnored`, so a stray click does not lose what was typed. `Escape` still closes it.
- A `Dialog` can open from another `Dialog` or a `SidePanel`. `Escape` closes only the top one.

**A list on the left, content on the right.** Mail, notes, conversations and files all work this way. A wide window shows both, a narrow one shows one at a time, and `onBack` returns to the list.

```tsx
const isNarrow = useMediaQuery("(max-width: 1000px)");

<AppShell … onBack={isNarrow && openId ? () => setOpenId(undefined) : undefined}>
    <Panes>
        {!(isNarrow && openId) && (
            <Pane
                width={isNarrow ? undefined : 340}
                header={<SearchField aria-label="Search" value={search} onChange={setSearch} style={{ width: "100%" }} />}
            >
                <div style={{ padding: "0 16px 16px" }}>
                    <ItemList>…</ItemList>
                </div>
            </Pane>
        )}
        {!(isNarrow && !openId) && (
            <Pane key={openId}>
                <Page>…</Page>
            </Pane>
        )}
    </Panes>
</AppShell>
```

**Conversations.** Put the messages in a `Pane` and the message box in its `footer`, which gets as wide as the `Page` above. `isFollowingEnd` stays at the end when new messages arrive, and does not pull people down while they read further up. `SidePanel` has it too.

```tsx
<Pane
    key={conversationId}
    isFollowingEnd
    footer={<Composer value={draft} onChange={setDraft} onSend={send} placeholder="Ask anything" />}
>
    <Page width="narrow">
        <Stack gap={24}>
            <Message isOwn>Why was November more expensive?</Message>
            <Message>
                <Prose>…</Prose>
            </Message>
        </Stack>
    </Page>
</Pane>
```

`Composer` calls `onListeningChange(false)` when a message is sent and on `Escape`. While work is running, `work="working"` shows pause, and typing brings Send back. To quote something, put a `Quote` above the `Composer`.

**Lists.** An `ItemRow` starts with an `icon` in a gray square, or with a `mark` of your own, such as an avatar.

| You want | Write |
|---|---|
| A time or an amount at the top right | `detail` |
| Not seen yet | `isNew`, which makes the name heavier and adds a dot |
| Playing now, or the current one | `isCurrent` |
| Its content is open beside it | `isOpen`. Leave it out when it goes to another page |
| A button, a switch or an amount on the right | Put it inside. At 640 px and below, icons or a single thing stay beside the text, and the rest moves below |
| A row to check off | `isChecked` and `onCheckedChange`. Tasks and shopping get crossed out. For choosing things add `checkedLook="selected"` |
| People can change the order | Pass `onMove` to `ItemList`. Each row gets a handle, and the arrow keys work too |

A name takes one line and ends with “…” when it is too long. For questions or steps that must be read completely, add `isNameWrapping`. A `mark` is at least 32 wide, so put small dots and status icons in `icon`.

**A panel on the right.** Put the page and the `SidePanel` in one row, with the panel last. Each scrolls on its own. When there is no room, set `isOverlay` to `true`, and the panel covers the page. With a sidebar, this starts at about 1000.

```tsx
const isNarrow = useMediaQuery("(max-width: 1000px)");

<div style={{ display: "flex", height: "100%" }}>
    <div style={{ flex: 1, minWidth: 0, overflow: "auto" }}>
        <Page>…</Page>
    </div>
    <SidePanel title="Details" isOpen={isOpen} onClose={() => setIsOpen(false)} isOverlay={isNarrow}>
        …
    </SidePanel>
</div>
```

Keep the `SidePanel` in the page and change only `isOpen`, so it can slide out when it closes. Change its width with `style={{ width: 420 }}`. `title` has only one line, so write long names in the content. The `Pane` above is easier than your own scrolling: `<Panes><Pane><Page>…</Page></Pane><SidePanel … /></Panes>`.

**Select text and edit it with AI.** The order is `SelectionTools` (tools for the selection), `RewriteMenu` (how to change it) and `ChangeReview` (before and after, and whether to replace). Put them in one container with `position: relative`, so they scroll with the text.

- Pass a copy as `range`: `getSelection().getRangeAt(0).cloneRange()`.
- `ranges` takes one range per paragraph. Do not use one `Range` across several.
- Keep the text from changing during the comparison, for example by turning off `contentEditable`.
- Afterwards, the app puts focus and selection back into the text.

**Click a source and mark its sentence.** `CiteMark` goes after the period. Find the text on click, mark it, and remove the mark when it is no longer needed.

```tsx
useEffect(() => {
    const range = document.createRange();
    range.selectNodeContents(sentenceRef.current!);
    return highlightText("source", [range]);
}, [openSource]);
```

`highlightText` has three looks: `source` is yellow, `selected` is gray and `removed` is crossed out. To mark only a few words, use `sliceRange(range, start, end)` first.

**Your own floating panel.** Give `FloatingPanel` a `popover="auto"` and an `id`, and give the button a `popoverTarget`. With `className="ui-popover"` it opens below the button, or above it when there is no room.

**Checkboxes** have 6 px of space on the left, which turns gray on hover. To line them up with the text above, add `marginLeft: -6` around them.

**`TextArea`** stops growing after about 9 lines. For more, use `style={{ height: 320, maxHeight: "none" }}`.

**Tables.** `Table` only shows. The app sorts. `cells` uses the `key` of each column, and the first column is always `name`.

```tsx
const [sort, setSort] = useState<{ key: "name" | "year"; isDescending: boolean }>({
    key: "name",
    isDescending: false,
});

const sorted = [...books].sort((a, b) => {
    const order = sort.key === "year" ? a.year - b.year : a.name.localeCompare(b.name);
    return sort.isDescending ? -order : order;
});

<Table
    columns={[
        { key: "name", label: "Name" },
        { key: "year", label: "Year", width: 90 },
    ]}
    rows={sorted.map((book) => ({
        id: book.id,
        name: book.name,
        note: book.year,
        cells: { year: book.year },
    }))}
    sort={sort}
    onSortChange={setSort}
    openId={openId}
    onOpen={setOpenId}
/>
```

At 540 px and below, the table keeps only the name, hides the other columns and shows `note` instead. Only the name can be sorted then. To sort by other columns on a phone, add a `Select`.

**Keyboard.** `Tab` reaches every button, `Escape` closes floating panels, and menus and small calendars use the arrow keys. After a dialog or a `SidePanel` closes, focus returns to where it was opened. The app has one job: when a pressed button or its row disappears, move focus to the next one.

## 5. Make a Mac app

A Mac window holds the web page. The Mac part can stay small: one Swift file that opens a window, shows the built page in a `WKWebView` and saves the data.

| Task | How |
|---|---|
| Red, yellow and green buttons | Leave 52 px with `windowControls`. Their center is 29 from the top edge, or 26 at a window width of 800 and below |
| Dragging the window | On mouse down in the header, tell the Mac side, which moves the window. Skip this on buttons and fields |
| `Tab` reaches buttons | Set `tabFocusesLinks = true`, or it stops only at fields |
| Dark theme | With `data-theme="system"`, the page follows the appearance of the window. For a fixed theme, set `window.appearance` to match |
| Microphone | Add `NSMicrophoneUsageDescription` to `Info.plist`. Load the page through its own URL scheme, not as a file |
| Saving data | The page hands the data to the Mac side, which writes it to Application Support |

**Not tested yet:** systems older than macOS 27, a real phone, and listening with VoiceOver.

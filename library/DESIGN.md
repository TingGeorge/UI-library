# Design guide

When the library does not have what you need, make it yourself with this guide. It will look like part of the same set.

**In one sentence:** quiet, with quality. The screen is almost only black, white and gray. Alignment, white space and thin lines tell things apart, not big blocks of color, heavy type or shadows.

Every rule comes from a screen that was judged by eye. The values are in [tokens.css](src/tokens.css). Use the variables and do not copy the numbers.

**What is fixed and what is up to you**

| Fixed, choose from this guide | Yours to decide |
|---|---|
| Colors, text sizes and weights | The main color and the content |
| The few values for spacing and corners | How wide and how high a part is |
| How each state looks | Where things go, and in how many columns |

## 0. Set up the page

Importing the library sets the font, the text color and the background. The CSS of your app only picks the main color:

```css
:root { --ui-accent: #4a6fa5; }
```

`--ui-accent` is the main color of the app. Set it once for the whole app. These eight are the safest, and Ink is the default:

Ink `#28282b`, Slate `#4a6fa5`, Sage `#5b8570`, Clay `#b0664b`, Plum `#7a6393`, Mist `#bdd2e4`, Sand `#e6d0a9`, Blush `#ecc6c8`

If you pick your own, take a muted color and avoid red. Red is for errors and deleting.

**Light and dark.** An app is light until it asks for something else on the `html` element: `data-theme="dark"`, or `data-theme="system"` to follow the computer. Every `--ui-` color then has the right value by itself, so a part made only from variables needs nothing more.

## 1. Check whether you need a new part

Go down this list and stop at the first that works:

1. **A component exists.** Use it. All of them are listed in [index.ts](src/index.ts).
2. **Parts can build it.** `Stack` arranges, `Text` writes, `Card` or `Section` makes areas and `Button` holds actions. Most things stop here, without any styles.
3. **It really does not exist**, such as a map or a line chart. Draw only the missing piece yourself. The title, buttons, menus and notes around it still come from the library.

Easy to mix up:

| You want | Use |
|---|---|
| Rows to read, one or two lines each | `ItemList` and `ItemRow` |
| To sort or compare several columns | `Table` |
| Things in order of time | `Timeline` |
| To choose by photo | `CardGrid` and `PhotoCard` |
| One of a few options, always visible | `SegmentedControl` for 2 to 4 short ones, `RadioGroup` when they need a note |
| One of many options | `Select`, or `SearchSelect` to type and find |
| A row of important numbers | `Stats` |
| To compare a few amounts | `BarChart` |
| A menu of actions | `Menu` |
| Details without leaving the page | `SidePanel`, or `Dialog` for something short |
| A list with content beside it, or a conversation | `Panes` and `Pane` |
| Details that are rarely needed | `Fold` |
| Several people or tags in one field | `TagField` |
| To search the whole app | A sidebar row or an icon button that opens `SearchDialog` |
| Welcome, sign-in or setup, step by step | `FocusShell` |
| One task that fills the window | `FullView` |

An `ItemRow` can start with two kinds of pictures. `icon` goes into a gray square. `mark` shows as it is, for avatars, numbers and marks you draw yourself.

`isOpen` on an `ItemRow` means that what it opens is showing beside it. For the one that is active right now, such as a playing song, use `isCurrent`. To only choose one, make your own row as in section 12, with `aria-pressed`.

**Rows in a list should look different from each other.** Use `Text` with `heading` for the title, and one or two lines of content below. Leave out an icon that is the same on every row.

**When every row has the same button**, use an icon button without a frame, plus a `tooltip`. Keep frames for the most important thing on the page.

**Opening an item to read and edit** should feel like a page, not a form. The title and the text change right where they stand, without field frames. `TextField` is for settings and filling in data.

## 2. Colors

| Used for | Variable |
|---|---|
| Main text | `--ui-ink` |
| Sidebar rows, text of secondary buttons | `--ui-ink-soft` |
| Notes, dates, units, axes | `--ui-muted` |
| Disabled text | `--ui-disabled` |
| Background of the content | `--ui-surface` |
| Background of anything that floats | `--ui-raised`. The same as the page in light, a step lighter in dark |
| Background of the sidebar and the window | `--ui-rail` |
| A sunken area, such as behind a segmented control | `--ui-well` |
| Dividers and chart grids | `--ui-line` |
| Frames of buttons, fields and floating panels | `--ui-outline` |
| Errors, deleting and over the limit | `--ui-danger`, and `--ui-danger-text` for red text |
| Needs attention but is not broken: late, almost full | `--ui-warning`, in a `Tag` or `Dot`, with words that explain it |
| A marked passage | `--ui-mark` as background |
| Added text or code | `--ui-added` as background. For removed text, a background of 8% `--ui-danger`, or gray with a line through it |

**Main color.** In your own drawings, do not use `--ui-accent` directly. These three are adjusted so they stay visible however light the main color is:

- `--ui-accent-fill`: large areas, such as primary buttons and bars.
- `--ui-accent-line`: thin lines, small shapes, dots and switches.
- `--ui-on-accent`: text on top of `--ui-accent-fill`.

**Use the main color only for** primary actions, selected things, finished things, the dot for unread items, and the data itself, such as bars and routes. Titles, icons and decoration stay gray or black.

**One primary button per screen.** If a bar that is always there, such as a player, already has one, the page uses outlined buttons. When a form opens, its submit button is the primary one, and the button behind it turns outlined.

**Category colors** are only for things people must tell apart at a glance. Use a small tag, dot or icon, never a whole filled area. The ones in use are `#5992db`, `#42a28d`, `#e49950`, `#9672cf` and `#696b71`. Background and text come from the same color:

```css
background: light-dark(
    color-mix(in srgb, var(--color) 15%, white),
    color-mix(in srgb, var(--color) 20%, #1b1b1d)
);
color: light-dark(color-mix(in srgb, var(--color) 62%, black), color-mix(in srgb, var(--color) 55%, white));
```

With more categories than colors, use gray icons for all of them instead of adding colors. Code highlighting also uses these colors, with the text color above.

Never rely on color alone. Put a word or an icon next to it.

**A color of your own needs two values.** Write `light-dark(#f4f4ef, #232422)`, first for light and then for dark. This is only for things without a variable, such as the land on a map. Do not write `white` or `black` for a background or for text.

**In dark, depth comes from light, not from shadow.** The sidebar is the darkest, the page is lighter and what floats is lighter still. Never use pure black. A main color gets lighter by itself until it is easy to see, and Ink turns pearl white.

## 3. Text

Write with `Text` and choose by purpose. Size, weight and color come together.

| `kind` | Used for | Size |
|---|---|---|
| `display` | An almost empty screen, such as a welcome page | 24 |
| `title` | The name of the thing that is open | 17 |
| `heading` | The title of a part | 14, a little heavier |
| `body` | Normal text | 14 |
| `reading` | Long text, with more line height | 14 |
| `note` | Explanations, gray | 13 |
| `small` | Dates, units and axes, gray | 12 |

- Use `Prose` for articles, notes, mail and long AI answers. Headings, lists, links and quotes are already styled.
- Code and commands use `--ui-font-code`, size 12, line height 20, on `--ui-well`.
- A link inside a sentence keeps the text color, with a thin `--ui-track` line below it.
- **There are only two weights:** 400 and 500. Do not use 600 or more. Position and white space are enough to make a title clear.
- Button text is 13 (`--ui-text-control`). Labels on a chart can go down to 11, but no smaller.
- Numbers that change, and columns of numbers, need `font-variant-numeric: tabular-nums` so they do not jump.
- A name that is too long for a list or a button ends with “…” on one line (`isTruncated`). A page title may wrap instead. Do not cut it off.
- Capitalize only the first word: `Add a photo`, not `Add A Photo`, and never all capitals.

## 4. Spacing and size

The only distances are `4, 8, 12, 16, 24, 36`:

| Distance | Used |
|---|---|
| 4 | Inside one thing, such as a name and its note |
| 8 | Between buttons |
| 12, 16 | Between related things |
| 24 | Between groups |
| 36 | Between parts of a page |

- A row is `--ui-height-row` (30) high, and a button or select is `--ui-height-control` (32).
- Panels have a padding of `--ui-inset-panel` (16), and rows have `--ui-inset-row` (10) at the sides.
- Use `Page` for a whole page, 600, 720 or 820 wide. Text should not keep growing with the window. A photo wall can be wider: set your own `max-width`, up to 1080.
- Screens that fill the window, such as boards, wide tables and schedules, do not use `Page`. Leave 16 at the sides, in line with the title in the header. A toolbar spans the full width below the header, with a line under it.
- The work area for editing photos or drawing uses `--ui-well`.
- With two columns, the main one is wide and the other just fits its content. When there is no room, stack them. Do not squeeze the text.
- **Not too empty, not too tight.** Every empty area needs a reason. A field for one line should not be three lines high.

**Alignment** matters more than white space. People notice 1 or 2 px:

- Icons, text and numbers in one column start on the same line. For an icon, look at the edge of the stroke, not its box.
- Icons and text are centered vertically.
- One line of text in a button, field or row uses `line-height: var(--ui-line-control)` (20). With 1.5, half a pixel is left over, and the text sits almost 1 px too high or too low. This shows most with Chinese characters, which fill their whole square.
- When a step or a state changes, buttons stay where they are. If the content above can grow, reserve the space, or put the buttons where they do not move. This rule beats “not too empty”.

## 5. Corners, lines and shadows

- Buttons, fields and rows use `--ui-radius-control` (7), panels `--ui-radius-panel` (10), and cards 12. Very small things, such as tags, use 5. Only avatars, dots and position marks on a picture are round. Tiles in a tight grid use 5.
- **Nested corners run parallel.** Outer radius = inner radius + padding + border. For example, 7 + 6 + 1 = 14. Round up to 4 when the sum gives less, because a smaller corner looks sharp next to the others.
- **Corners bend slowly, like the ones on a phone.** Write both lines below for every rectangle. Browsers that cannot draw this shape show a normal round corner in the same size. Circles, bars and anything with `border-radius: 50%` stay as they are.

```css
border-radius: calc(var(--ui-radius-control) * var(--ui-corner-scale));
corner-shape: squircle;
```

- Lines are always 1 px, in `--ui-line` or `--ui-outline`. No black, thick or dashed lines as decoration.
- Separate with white space first, then with a thin line, and with a frame last. Do not frame every part, and do not put frames inside frames.
- **Something you can choose does not always need a frame.** A select in a message box, or a small option next to a title, is only gray words, without a frame or an arrow. A gray background shows on hover. Keep frames for rows of settings and forms.
- **Only things that really float have a shadow:** menus, dialogs, pop-up cards and marks on a picture. Use `--ui-shadow-floating` together with `--ui-raised`. Cards on the page have a thin frame and no shadow. A bar fixed to the edge of the window does not float either, so a line separates it.

## 6. Icons

- Draw on a 24 × 24 grid and show at 16 px. Lines only, not filled, with round ends and corners, 1.75 thick (1.6 for icons in card titles).
- They take the color of the text beside them (`currentColor`).
- Explain an icon button with `tooltip`: white text on dark, after half a second. Near an edge it moves itself back into view.
- Filled means “on”, such as pinned or saved.
- A button that is only an icon always needs an `aria-label` and a `tooltip`.
- Icons whose lines do not close, such as shuffle, repeat or bold, cannot be filled. Write `fill="none"` on the `path`, and the button turns gray while it is on.
- The most common icons are in `Icon`. Draw the others yourself in the same way. AI uses `spark`. No emoji, and no second icon set.

## 7. Every state

| State | Look |
|---|---|
| Normal | No background |
| Hover | `--ui-hover` for buttons and menu rows, the lighter `--ui-hover-rail` for whole rows on the page and in the sidebar. Inside `@media (hover: hover) and (pointer: fine)` |
| Pressed | `--ui-pressed`, for whole rows and cards too. A photo fades to .8. What is already selected does not change |
| A shape that can be chosen but is not | `--ui-surface` with a 1 px `--ui-accent-line`, like an empty checkbox |
| The selected row | `--ui-selected`. If it only has a name, the weight becomes 500. With two or more lines it does not |
| The open card, or anything with a frame | The frame becomes `--ui-outline-focus`, without a background |
| A chosen photo or thumbnail | A 2 px ring in `--ui-accent-line` with a 2 px gap, and a check mark. The others stay clean |
| The current one, such as a playing song | `--ui-selected`, with a small icon |
| Not seen yet | Weight 500 for the name, followed by an 8 px dot in `--ui-accent-line` |
| A selected mark or shape | `--ui-accent-fill`, with text in `--ui-on-accent` |
| On or checked | `--ui-accent-line` or `--ui-accent-fill` |
| Keyboard focus | `outline: 2px solid var(--ui-focus)`, only on `:focus-visible` |
| Disabled | Text in `--ui-disabled`, no hover. Shapes get a `--ui-hover` background and no line |
| Cannot be chosen now, but can later | Same look, with the line in `--ui-outline` |
| Loading | `Skeleton` or `WorkingText`, which says what is happening |
| Empty | `EmptyState`, which says how to start. Add `size="small"` inside a pane, a card or a panel |
| Error | `Notice` or the `error` of a field, which says how to solve it |
| Right or wrong answer | `done` and `failed` of `StatusMark`. To explain why, use `Notice` with `success` or `danger`, one per screen |

**A button that adds an item**, such as `Add a card` at the end of a list, sits on the left in gray, starts with a `plus`, lines up with the text of the list and has no frame.

**Things you drag** have the `grip` icon as a handle. The one being dragged gets `--ui-shadow-floating`. The place where it will land is filled with `--ui-well`, not a dashed line. For lists, use `onMove` of `ItemList`.

Hover and selected differ by only a little gray. Do not use the main color as a background for them. A selected item does not change again on hover.

If a selection can be cleared, a second click or `Escape` clears it. When people can select many:

- One press of `Escape` should not clear everything.
- If there is a limit, say so first, and explain how to swap one when it is full.

## 8. Motion

- Motion only explains what changed: a switch slides, a panel comes in from the side, a bar grows. Nothing moves just to look nice.
- 120 to 260 milliseconds, `ease-out`. Small things are fast and large things slower. No bounce.
- What comes in by itself also leaves the same way, a little faster. A toast rises 8 px and sinks again, and a side panel slides 10 px. Everything else that closes is gone at once.
- Menus, page changes and anything from the keyboard appear at once.
- Animate `transform`, `translate`, `scale` and `opacity` first, because they stay smooth.
- Always add `@media (prefers-reduced-motion: reduce)` and turn the motion off there. A short fade may stay.

## 9. Charts, maps and other drawings

These rules hold for any drawing:

- **The data leads.** Data uses `--ui-accent-line` or `--ui-accent-fill`. Grids, axes and backgrounds fade to a very light gray. If you squint, you should see only the data.
- **Everything you draw means something.** If you cannot say what a line or a color stands for, leave it out.
- **The same thing looks the same.** When it shows both in the drawing and in a list, it has the same mark, and both change when it is selected.
- **Lines and handles on a photo** are white with an edge of `--ui-accent-line`, so they show on dark and light photos.
- **Selecting changes only the color.** Size, position and neighbors stay.
- **Highlight only what is selected**, whether it is one or several. When you compare many, the selected ones keep their color and the rest fade. Do not give each one its own color.
- **Text does not cover data.** Label only the key numbers. The others show on hover or when selected. Text never sits on a line and is never cut off at an edge.
- **Scaling down scales only the drawing.** Text, marks and line widths stay. Marks that fill the whole drawing may shrink with it, but text stays at 11 or more.
- **Add a legend only when the meaning is unclear.** Put it above the drawing and use exactly the same marks.
- **No decoration.** No 3D, gradients or glow. Gradients are only for welcome screens (`Mist`).
- **Not only for the mouse.** The keyboard and screen readers get the same content, and the drawing has an `aria-label` that states the main point.

Common sizes: lines 2 thick, and 3 for the most important one. A fill below a line at .1 opacity. Small dots 7 to 12 wide with a 2 px white edge. Marks with a number 24 wide, with text at 12.

**Example: a map of a route**

This is one result of the rules above, not a rule itself. For something else, follow the rules and not these numbers.

| Part | What it uses here | Rule |
|---|---|---|
| Land, water, contour lines | `#f4f4ef`, `#dde8ee`, `#e2e2d8`, and in dark `#232422`, `#1b2a33`, `#34352f` | The data leads |
| Route | `--ui-accent-line`, 3 thick | The data leads |
| Stops | Circles in `--ui-surface` with a number on the map and in the list. Both turn `--ui-accent-fill` when selected | The same thing looks the same |
| Names of stops | A small white card on hover or when selected | Text does not cover data |
| Place names | `--ui-ink-soft`, because `--ui-muted` is hard to read on water | Text must be readable |

## 10. Phones, keyboard and small windows

- Let the width of the container decide the layout (`@container`), so a component also works in a narrow panel.
- At 390 px wide, the page must not scroll sideways.
- For touch (`@media (pointer: coarse)`), targets are `--ui-height-touch` (42) high and field text is 16. Otherwise an iPhone zooms the page.
- Use real `<button>`, `<input>` and `<a>` elements, not a `<div>` with a click. A shape can be small, but its target should be large.
- When shapes are too dense for 42, keep at least 24 without dead gaps between them. Below that, let the drawing scroll sideways in its own box.
- Whatever can be dragged also works with the arrow keys. `Escape` closes floating panels.
- In a group of many small things, `Tab` stops once, and the arrow keys move inside. `MiniCalendar` works this way.
- When a floating panel closes, focus returns to the button that opened it.
- After a row is deleted, focus moves to the next row, not to the top of the page.

## 11. Writing

- English by default, in short, everyday words. Buttons say the action: `Save changes`, not `OK`.
- Messages say what to do next, not only that something went wrong.
- No exclamation marks and no cheering.

Your own components use the same names:

| Meaning | Name |
|---|---|
| The current value, and when it changes | `value` and `onChange`, which gives the new value directly |
| Which one, or which ones, are selected | `selectedId` and `onSelectedIdChange`, `selectedIds` and `onSelectedIdsChange` |
| Yes or no | Starts with `is`, such as `isOpen` and `isSelected` |
| A title, a name, the text on a button, an explanation | `title`, `name`, `label`, `note` |
| Buttons at the side | `actions` |
| Opened or closed by a click | `onOpen`, `onClose` |

## 12. Start from here

Give your classes their own prefix, not `ui-`. `"ui-library"` is the name of the installed package. Inside this project, use the path to `src` instead.

```tsx
import { Text } from "ui-library";

type DistanceProps = {
    name: string;
    value: string;
    isSelected?: boolean;
    onClick: () => void;
};

export function Distance({ name, value, isSelected = false, onClick }: DistanceProps) {
    return (
        <button type="button" className="distance" aria-pressed={isSelected} onClick={onClick}>
            {name}
            <Text as="span" kind="small">
                {value}
            </Text>
        </button>
    );
}
```

```css
.distance {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    width: 100%;
    min-height: var(--ui-height-row);
    padding: 0 var(--ui-inset-row);
    border: 0;
    border-radius: calc(var(--ui-radius-control) * var(--ui-corner-scale));
    corner-shape: squircle;
    background: transparent;
    color: var(--ui-ink);
    font: var(--ui-text-body) / var(--ui-line-control) var(--ui-font);
    font-variant-numeric: tabular-nums;
    cursor: var(--ui-cursor);
}

.distance:focus-visible { outline: 2px solid var(--ui-focus); outline-offset: -2px; }

@media (hover: hover) and (pointer: fine) {
    .distance:hover { background: var(--ui-hover-rail); }
}

.distance:active { background: var(--ui-pressed); }
.distance[aria-pressed="true"] { background: var(--ui-selected); font-weight: 500; }

@media (pointer: coarse) {
    .distance { min-height: var(--ui-height-touch); }
}
```

## 13. Check before you finish

- [ ] Next to a `Card` and a `Button` from the library, it looks like the same set.
- [ ] Grays, corners and shadows use variables, or the values given in sections 5 and 9.
- [ ] The main color shows only on primary actions, selected things, finished things and data.
- [ ] No weight of 600 or more, and no needless frames or shadows.
- [ ] Icons and text on the left share one line, and nothing jumps when a state changes.
- [ ] You looked at every state: normal, hover, pressed, selected, keyboard focus and disabled.
- [ ] You looked at no data, one item and very long names.
- [ ] At 390 px wide nothing scrolls sideways, and a finger can reach everything.
- [ ] It looks right with `data-theme="dark"` too.
- [ ] With the main color at a very light `#e6d0a9` and a very dark `#28282b`, everything is readable.
- [ ] Everything works with only the keyboard.

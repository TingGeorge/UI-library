# UI Library

A calm, consistent set of React components for desktop-style apps and websites. Pick one main color, and everything else already fits together.

https://github.com/user-attachments/assets/b6d9767b-0709-462c-ae4d-20e2b35c7926

## Features

- **72 components**, from buttons and tables to message boxes, photo walls and AI parts.
- **One look.** Corners, spacing, text sizes and shadows are fixed, so every app feels the same.
- **One color to choose.** Set `--ui-accent`, and text, lines and check marks stay readable on any shade.
- **Light and dark.** Switch with one attribute, or follow the computer.
- **Works with the keyboard** and at phone width.
- **No dependencies** besides React. Styles come along with the import.

## Made with UI Library

![Twelve different apps made with UI Library](assets/overview.jpg)

## Installation

You need React 19.2 or newer, and a bundler that handles CSS, such as Vite.

Download the library next to your app and build the package once, with [Bun](https://bun.com):

```bash
git clone https://github.com/TingGeorge/UI-library.git
cd UI-library/library
bun install
bun run build
bun pm pack --destination releases
```

Then add the file it wrote, from the folder of your app:

```bash
bun add ui-library@../UI-library/library/releases/ui-library-0.1.22.tgz
```

**Working with an agent?** Give Claude Code, Codex or another coding agent the address of this repository and say what you want to build. [AGENTS.md](AGENTS.md) tells it the rest.

## Usage

```tsx
import { Button, Card, Stack, Text } from "ui-library";

export function Welcome() {
    return (
        <Card title="Weekend hike">
            <Stack gap={12}>
                <Text tone="muted">Meet at the trailhead at seven.</Text>
                <Button variant="primary">Join</Button>
            </Stack>
        </Card>
    );
}
```

```css
:root { --ui-accent: #5b8570; }
```

For the dark theme, write `<html data-theme="dark">`, or `data-theme="system"` to follow the computer. Without it, an app is always light.

## Components

| | |
|---|---|
| **Layout** | `AppShell` `SidebarItem` `FocusShell` `FullView` `Page` `Panes` `Section` `Stack` `Card` `Fold` `SidePanel` `Divider` `Breadcrumbs` `Mist` |
| **Actions and choices** | `Button` `Menu` `Checkbox` `Switch` `SegmentedControl` `RadioGroup` `Select` `SearchSelect` `Slider` `NumberField` `MiniCalendar` `DatePicker` `Filters` `SettingRow` `SelectionBar` |
| **Text input** | `TextField` `TextArea` `SearchDialog` `SearchField` `TagField` `Composer` `RequestField` |
| **Content** | `Text` `Prose` `Message` `ItemList` `Table` `Timeline` `PhotoCard` `PhotoWall` `Stats` `BarChart` `Avatar` `Tag` `Dot` `Rating` `FileCard` `FilePreview` `Quote` |
| **Feedback** | `Toast` `Notice` `Dialog` `ConfirmDialog` `EmptyState` `Skeleton` `Progress` `StatusMark` `Steps` |
| **AI** | `WorkingText` `AskCard` `SummaryCard` `SourceList` `SelectionTools` `RewriteMenu` `ChangeReview` `ChangedText` |

## Documentation

- [Guide](library/README.md): how to set up an app, which component to use, and recipes.
- [Design guide](library/DESIGN.md): how to make a part the library does not have, in the same style.
- [Instructions for agents](AGENTS.md): what Claude, Codex and other coding agents should read first, with a few lines to paste into your app.
- **Showcase:** every component on a live page. Run it with the commands below.

## Development

```bash
cd library
bun install
bun run dev
```

The showcase opens at http://127.0.0.1:8018, and the example apps at `/examples/<name>.html`, such as [`/examples/notes.html`](http://127.0.0.1:8018/examples/notes.html).

| Command | What it does |
|---|---|
| `bun run dev` | Starts the showcase and the example apps |
| `bun run typecheck` | Checks the types |
| `bun run compat` | Checks that apps written for the version on `main` still work |
| `bun run build` | Builds the package into `dist/` |
| `bun run package` | Raises the version and writes the installable file |

| Folder | What is inside |
|---|---|
| `library/src` | The components and their styles |
| `library/showcase` | The showcase |
| `library/examples` | Nine example apps and two style tests |

## License

[MIT](LICENSE)

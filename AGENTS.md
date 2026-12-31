# Instructions for agents

UI Library is a set of React components with one fixed look: quiet, mostly black, white and gray, held together by alignment and white space.

Find your task first:

- **You build an app with this library:** read section 1.
- **You change the library itself:** read section 2.

## 1. Build an app with the library

**Read these before you write any UI:**

1. [library/README.md](library/README.md): installation, which component to use, and recipes.
2. [library/DESIGN.md](library/DESIGN.md): colors, text, spacing and states. Read it before you draw anything the library does not have.

In an app that has the library installed, the same files are in `node_modules/ui-library/`.

**Rules**

- Look for a finished component first. Then combine parts such as `Stack`, `Text`, `Card` and `Button`. Draw something yourself only when both fail.
- The app chooses one main color with `--ui-accent`, its content and its layout. Corners, spacing, text sizes and shadows stay as they are.
- Do not override classes that start with `ui-`. Do not copy color or size values. Use the `--ui-` variables.
- Do not add another component library, icon set or CSS framework.
- When another design guide or skill disagrees, the library wins.
- Use at most one primary button per screen. Text has two weights, 400 and 500.
- Light and dark both work. `data-theme="dark"` or `data-theme="system"` on `<html>` turns dark on. Give a color of your own two values with `light-dark()`.
- Search over a whole app is a `Search` row that opens `SearchDialog`, not a field that is always visible.
- Check every screen at 1100 px and 390 px, with long names, with no data and with only the keyboard.

**Set up a new app**

The app installs one file from `library/releases/`. That folder is not in git, so build the file when it is missing. Put this repository next to the app, not inside it:

```bash
git clone https://github.com/TingGeorge/UI-library.git
cd UI-library/library
bun install
bun run build
bun pm pack --destination releases
```

Then, in the folder of the app, with the version it wrote:

```bash
bun add ui-library@../UI-library/library/releases/ui-library-0.1.22.tgz
```

Agents only read the instructions of the project they work in. So copy this into the `AGENTS.md` of the app:

```md
## User interface

This app uses `ui-library` for its whole interface.

Before you write or change any UI, read `node_modules/ui-library/README.md`.
Before you draw something the library does not have, read `node_modules/ui-library/DESIGN.md`.

- Use the components of `ui-library` first, and combine them before you write your own.
- Set only `--ui-accent`. Do not override `ui-` classes or add another UI library.
- When another design guide or skill disagrees, the library wins.
```

Claude Code reads `CLAUDE.md` instead. Add one next to it with this single line:

```md
@AGENTS.md
```

## 2. Change the library

| Folder | What is inside |
|---|---|
| `library/src` | The components. `index.ts` lists what is public, `tokens.css` holds the values and `components.css` the styles |
| `library/showcase` | One page per topic, with every component |
| `library/examples` | Example apps. They use the components the way an app would |
| `library/compat` | The check that apps written for the version on `main` still work |

**Before you change how something looks**, ask. Many details were chosen by eye, and what looks odd may be on purpose.

- Add a component only when at least two different apps need it. Otherwise it belongs in the app.
- Keep looks fixed. An option may change content or behavior, and only rarely the look.
- Name things as in section 11 of `library/DESIGN.md`: `value` and `onChange`, `isOpen` and `onClose`, `title`, `name`, `label`, `note`.
- Add no dependencies. Text in components and in the showcase is English.
- A new component also needs an export in `index.ts`, an example in the showcase and a row in `library/README.md`.

**Keep old apps working.** An app that updates must not have to change its code.

- Do not remove or rename a component, an option, a choice such as `variant="plain"`, a word in `Words` or a `--ui-` variable. Do not make an optional one required.
- For a better name, add the new one and keep the old one working. Mark the old one with `/** @deprecated Use … */`, so that editors cross it out.
- A callback keeps giving what it gave. A new kind of value needs a new callback or an option that turns it on.
- `bun run compat` finds these. It cannot see behavior, so watch that yourself: what happens without an option, which key does what, and when a callback is called. New behavior that an app could notice needs an option that is off at first.
- Only the owner decides to break something. Then raise the middle number, such as 0.1.22 to 0.2.0, and write in `library/README.md` what an app has to change.

**Check your work** in `library/`:

```bash
bun run typecheck
bun run compat
bun run dev
```

Open http://127.0.0.1:8018 and look at the page you changed, and at the examples that use the component, at 1134 px and 390 px, in light and in dark. The button at the top right switches, and the examples follow it. After a change to shared styles, look at every page.

**Raise the version in the same pull request** whenever something in `library/src` changes, without asking first. Otherwise apps do not get the change. `bun run package` raises it and writes a new file to `library/releases/`. Update the version named in `README.md`, `AGENTS.md` and `library/README.md` too. Commit and push only when you are asked to.

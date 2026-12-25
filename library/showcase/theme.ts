const KEY = "theme";

export type Theme = "light" | "dark";

export function readTheme(): Theme {
    return localStorage.getItem(KEY) === "dark" ? "dark" : "light";
}

/** The example apps follow the choice too, because they share the same address. */
export function saveTheme(theme: Theme) {
    localStorage.setItem(KEY, theme);
    document.documentElement.dataset.theme = theme;
}

document.documentElement.dataset.theme = readTheme();

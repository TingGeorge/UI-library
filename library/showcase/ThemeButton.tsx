import { useState } from "react";
import { Button } from "../src";
import { Icon } from "./icons";
import { readTheme, saveTheme } from "./theme";

export function ThemeButton() {
    const [theme, setTheme] = useState(readTheme);
    const other = theme === "dark" ? "light" : "dark";

    function change() {
        saveTheme(other);
        setTheme(other);
    }

    return (
        <Button
            icon={<Icon name={theme === "dark" ? "sun" : "moon"} />}
            aria-label={`Use the ${other} theme`}
            tooltip={other === "dark" ? "Dark" : "Light"}
            style={{ marginLeft: "auto" }}
            onClick={change}
        />
    );
}

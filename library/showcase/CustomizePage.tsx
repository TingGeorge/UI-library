import { useState } from "react";
import {
    Button,
    Checkbox,
    DatePicker,
    MiniCalendar,
    Progress,
    RadioGroup,
    SearchField,
    SegmentedControl,
    Stack,
    SummaryCard,
    Switch,
    TextField,
    type Words,
    WordsProvider,
} from "../src";
import { Example } from "./pages";

export const COLORS = [
    { name: "Ink", code: "#28282b" },
    { name: "Slate", code: "#4a6fa5" },
    { name: "Sage", code: "#5b8570" },
    { name: "Clay", code: "#b0664b" },
    { name: "Plum", code: "#7a6393" },
    { name: "Mist", code: "#bdd2e4" },
    { name: "Sand", code: "#e6d0a9" },
    { name: "Blush", code: "#ecc6c8" },
];

const CHINESE: Partial<Words> = {
    locale: "zh-TW",
    weekdays: ["日", "一", "二", "三", "四", "五", "六"],
    yesterday: "昨天",
    today: "今天",
    tomorrow: "明天",
    pickDate: "選日期",
    clearDate: "清除日期",
    previousMonth: "上個月",
    nextMonth: "下個月",
    search: "搜尋",
    clearSearch: "清除搜尋",
    summary: "摘要",
    update: "更新",
};

export const COLOR_CODE = /^#[0-9a-f]{6}$/i;

export function CustomizePage() {
    const root = document.documentElement;
    const [code, setCode] = useState(() => root.style.getPropertyValue("--ui-accent") || COLORS[0].code);
    const [date, setDate] = useState(() => new Date());
    const [size, setSize] = useState("medium");
    const [view, setView] = useState("week");
    const isColor = COLOR_CODE.test(code);

    // On the whole page, so the other pages of the showcase can be looked at in this colour too
    function change(next: string) {
        setCode(next);
        if (COLOR_CODE.test(next)) {
            root.style.setProperty("--ui-accent", next);
        }
    }

    return (
        <>
            <Example
                title="Pick a color"
                note="The first one is the default. Your choice applies to every page here until you reload."
            >
                <div className="swatches">
                    {COLORS.map((color) => (
                        <button
                            key={color.code}
                            type="button"
                            aria-pressed={color.code === code.toLowerCase()}
                            onClick={() => change(color.code)}
                        >
                            <i style={{ background: color.code }} />
                            {color.name}
                        </button>
                    ))}
                </div>
            </Example>
            <Example
                title="Or enter your own"
                note="Very light or very dark is fine. Text, check marks and lines adjust so they stay easy to see."
            >
                <div className="fields">
                    <TextField
                        label="Color code"
                        spellCheck={false}
                        value={code}
                        error={isColor ? undefined : "Use six digits, such as #4a6fa5."}
                        onChange={(value) => change(value.trim())}
                    />
                </div>
            </Example>
            <Example
                title="How it looks"
                note="Corners, spacing, text sizes and shadows are fixed, so every app feels the same."
            >
                <div className="customized">
                    <div>
                        <Button variant="primary">Save changes</Button>
                        <Button variant="outlined">Cancel</Button>
                        <Switch aria-label="Sync" defaultChecked />
                        <Switch aria-label="Sounds" />
                    </div>
                    <div>
                        <Checkbox defaultChecked>Remember me</Checkbox>
                        <Checkbox>Send updates</Checkbox>
                    </div>
                    <RadioGroup
                        aria-label="Size"
                        options={[
                            { value: "small", label: "Small" },
                            { value: "medium", label: "Medium" },
                            { value: "large", label: "Large" },
                        ]}
                        value={size}
                        onChange={setSize}
                    />
                    <div>
                        <SegmentedControl
                            aria-label="View"
                            options={[
                                { value: "week", label: "Week" },
                                { value: "day", label: "Day" },
                            ]}
                            value={view}
                            onChange={setView}
                        />
                        <Progress label="Done" value={3} max={5} />
                    </div>
                    <div className="calendar">
                        <MiniCalendar value={date} onChange={setDate} />
                    </div>
                </div>
            </Example>
            <Example
                title="Change the built-in words"
                note="Buttons, dates and hints can use your own words. Set them once for the whole app."
            >
                <Language />
            </Example>
        </>
    );
}

function Language() {
    const [language, setLanguage] = useState("chinese");
    const [query, setQuery] = useState("");
    const [day, setDay] = useState<Date>();

    return (
        <Stack gap={16} className="wide">
            <SegmentedControl
                aria-label="Language"
                options={[
                    { value: "chinese", label: "Chinese" },
                    { value: "english", label: "English" },
                ]}
                value={language}
                onChange={setLanguage}
            />
            <WordsProvider words={language === "chinese" ? CHINESE : {}}>
                <Stack direction="row" gap={8} isWrapping>
                    <SearchField aria-label="Search" value={query} onChange={setQuery} />
                    <DatePicker aria-label="Date" value={day} onChange={setDay} />
                </Stack>
                <SummaryCard onUpdate={() => {}}>
                    <p>Start early, because the ridge is in the fog after one o'clock.</p>
                </SummaryCard>
            </WordsProvider>
        </Stack>
    );
}

import { useState } from "react";
import { AppShell, SidebarItem } from "../src";
import { AgentPartsPage } from "./AgentPartsPage";
import { BuildPage } from "./BuildPage";
import { CardPage } from "./CardPage";
import { CustomizePage } from "./CustomizePage";
import { DataPage } from "./DataPage";
import { FilePage } from "./FilePage";
import { FocusPage } from "./FocusPage";
import { Icon, type IconName } from "./icons";
import { LayoutPage } from "./LayoutPage";
import { OrganizePage } from "./OrganizePage";
import {
    ButtonPage,
    CheckboxPage,
    FloatingPage,
    MiniCalendarPage,
    SegmentedControlPage,
    SelectPage,
    ShellPage,
    SidebarItemPage,
    StatusPage,
    SwitchPage,
    TextFieldPage,
    TokenPage,
} from "./pages";
import { PeoplePage } from "./PeoplePage";
import { PinButton } from "./PinButton";
import { ReadingPage } from "./ReadingPage";
import { SliderPage } from "./SliderPage";
import { TablePage } from "./TablePage";
import { ThemeButton } from "./ThemeButton";
import { WritingPage } from "./WritingPage";

const PAGES = [
    { name: "Foundations", icon: "drop", Page: TokenPage },
    { name: "Customize", icon: "sliders", Page: CustomizePage },
    { name: "Layout", icon: "columns", Page: LayoutPage },
    { name: "Buttons", icon: "plus", Page: ButtonPage },
    { name: "Segmented control", icon: "columns", Page: SegmentedControlPage },
    { name: "Switch", icon: "toggle", Page: SwitchPage },
    { name: "Sliders and numbers", icon: "sliders", Page: SliderPage },
    { name: "Checkbox and radio", icon: "check", Page: CheckboxPage },
    { name: "Text and search", icon: "text", Page: TextFieldPage },
    { name: "Select", icon: "chevron", Page: SelectPage },
    { name: "Calendar and date", icon: "calendar", Page: MiniCalendarPage },
    { name: "Status and notices", icon: "bell", Page: StatusPage },
    { name: "Sidebar item", icon: "rows", Page: SidebarItemPage },
    { name: "Menus and dialogs", icon: "layers", Page: FloatingPage },
    { name: "Table and breadcrumbs", icon: "table", Page: TablePage },
    { name: "Data and photos", icon: "chart", Page: DataPage },
    { name: "Photo cards and filters", icon: "image", Page: CardPage },
    { name: "People and ratings", icon: "person", Page: PeoplePage },
    { name: "Files and panels", icon: "file", Page: FilePage },
    { name: "AI at work", icon: "spark", Page: AgentPartsPage },
    { name: "AI writing and sources", icon: "text", Page: WritingPage },
    { name: "Lists and summaries", icon: "inbox", Page: OrganizePage },
    { name: "Reading and panes", icon: "columns", Page: ReadingPage },
    { name: "Build your own", icon: "sliders", Page: BuildPage },
    { name: "Welcome and sign-in", icon: "map", Page: FocusPage },
    { name: "App shell", icon: "frame", Page: ShellPage },
] satisfies { name: string; icon: IconName; Page: () => React.ReactNode }[];

export function Showcase() {
    const [current, setCurrent] = useState(0);
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [pinnedPages, setPinnedPages] = useState<string[]>([]);
    const { name, Page } = PAGES[current];

    function show(index: number) {
        setCurrent(index);
        if (matchMedia("(max-width: 800px)").matches) {
            setSidebarOpen(false);
        }
    }

    function pin(isPinned: boolean) {
        const others = pinnedPages.filter((page) => page !== name);
        setPinnedPages(isPinned ? [...others, name] : others);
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
            sidebar={PAGES.map((page, index) => (
                <SidebarItem
                    key={page.name}
                    icon={<Icon name={page.icon} />}
                    isSelected={index === current}
                    onClick={() => show(index)}
                >
                    {page.name}
                </SidebarItem>
            ))}
            header={
                <>
                    <h1>{name}</h1>
                    <PinButton pinned={pinnedPages.includes(name)} onChange={pin} />
                    <ThemeButton />
                </>
            }
        >
            <div className="page">
                <Page />
            </div>
        </AppShell>
    );
}

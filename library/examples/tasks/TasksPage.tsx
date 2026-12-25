import { type FormEvent, useState } from "react";
import {
    AppShell,
    Button,
    Checkbox,
    ConfirmDialog,
    DatePicker,
    Dialog,
    EmptyState,
    Menu,
    Progress,
    RadioGroup,
    SearchField,
    Section,
    Select,
    SidebarItem,
    Tag,
    Text,
    TextArea,
    Toast,
    ToastRegion,
    useMediaQuery,
} from "../../src";
import { Icon, type IconName } from "../../showcase/icons";
import {
    daysFromToday,
    daysUntil,
    PRIORITIES,
    PROJECTS,
    SAMPLE_TASKS,
    type Status,
    STATUSES,
    type Task,
} from "./data";

type View = {
    name: string;
    icon?: IconName;
    includes: (task: Task) => boolean;
};

type Removed = {
    task: Task;
    index: number;
};

const VIEWS: View[] = [
    {
        name: "Today",
        icon: "calendar",
        includes: ({ due, status }) => {
            if (!due) {
                return false;
            }
            const days = daysUntil(due);
            return days === 0 || (days < 0 && status !== "done");
        },
    },
    { name: "All", icon: "rows", includes: () => true },
    { name: "Completed", icon: "check", includes: ({ status }) => status === "done" },
];

const PROJECT_VIEWS: View[] = PROJECTS.map(({ name }) => ({
    name,
    includes: (task) => task.project === name,
}));

const DUE_GROUPS = ["Overdue", "Today", "Tomorrow", "Later", "No date", "Earlier"];

const NO_ROOM_FOR_PANEL = "(max-width: 1000px)";

export function TasksPage() {
    const [tasks, setTasks] = useState(SAMPLE_TASKS);
    const [view, setView] = useState(VIEWS[0]);
    const [query, setQuery] = useState("");
    const [selectedId, setSelectedId] = useState<number>();
    const [removed, setRemoved] = useState<Removed>();
    const [isClearing, setIsClearing] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const opensDialog = useMediaQuery(NO_ROOM_FOR_PANEL);

    const inView = tasks.filter(view.includes);
    const shown = inView.filter(({ title }) => title.toLowerCase().includes(query.trim().toLowerCase()));
    const selected = tasks.find(({ id }) => id === selectedId);

    function show(next: View) {
        setView(next);
        setQuery("");
        setSelectedId(undefined);
        if (matchMedia("(max-width: 800px)").matches) {
            setSidebarOpen(false);
        }
    }

    function update(id: number, changes: Partial<Task>) {
        setTasks((current) => current.map((task) => (task.id === id ? { ...task, ...changes } : task)));
    }

    function add(title: string) {
        const project = PROJECT_VIEWS.includes(view) ? view.name : "Personal";
        const task: Task = {
            id: Math.max(0, ...tasks.map(({ id }) => id)) + 1,
            title,
            project,
            status: view.name === "Completed" ? "done" : "todo",
            priority: "normal",
            due: view.name === "Today" ? daysFromToday(0) : undefined,
            note: "",
        };
        setTasks([...tasks, task]);
    }

    function remove(task: Task) {
        setRemoved({ task, index: tasks.indexOf(task) });
        setTasks(tasks.filter(({ id }) => id !== task.id));
        setSelectedId(undefined);
    }

    function undoRemove({ task, index }: Removed) {
        setTasks([...tasks.slice(0, index), task, ...tasks.slice(index)]);
        setRemoved(undefined);
    }

    function clearDone() {
        setTasks(tasks.filter(({ status }) => status !== "done"));
        setSelectedId(undefined);
        setIsClearing(false);
    }

    const actions = { update, remove, open: setSelectedId, selectedId };
    const detail = selected && (
        <TaskDetail
            key={selected.id}
            task={selected}
            onChange={(changes) => update(selected.id, changes)}
            onRemove={() => remove(selected)}
            onClose={() => setSelectedId(undefined)}
        />
    );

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
            sidebar={
                <>
                    {VIEWS.map((item) => (
                        <SidebarItem
                            key={item.name}
                            icon={item.icon && <Icon name={item.icon} />}
                            count={tasks.filter(item.includes).length}
                            isSelected={item === view}
                            onClick={() => show(item)}
                        >
                            {item.name}
                        </SidebarItem>
                    ))}
                    <Section title="Projects">
                        {PROJECT_VIEWS.map((item, index) => (
                            <SidebarItem
                                key={item.name}
                                icon={<i className="dot" style={{ background: PROJECTS[index].color }} />}
                                count={tasks.filter(item.includes).length}
                                isSelected={item === view}
                                onClick={() => show(item)}
                            >
                                {item.name}
                            </SidebarItem>
                        ))}
                    </Section>
                </>
            }
            header={
                <>
                    <Text as="h1" kind="heading">
                        {view.name}
                    </Text>
                    <div className="header-end">
                        {view.name === "Completed" && inView.length > 0 && (
                            <Button variant="outlined" onClick={() => setIsClearing(true)}>
                                Clear all
                            </Button>
                        )}
                        <SearchField aria-label="Search tasks" value={query} onChange={setQuery} />
                    </div>
                </>
            }
        >
            <div className="tasks">
                <div className="tasks-main">
                    <div className="tasks-top">
                        <QuickAdd key={view.name} onAdd={add} />
                        {inView.length > 0 && (
                            <Progress
                                label="Done"
                                value={inView.filter(({ status }) => status === "done").length}
                                max={inView.length}
                            />
                        )}
                    </div>
                    {shown.length === 0 && query && (
                        <EmptyState
                            icon={<Icon name="search" />}
                            title={`No results for “${query}”`}
                            note="Try another word, or look in All."
                        >
                            <Button variant="outlined" onClick={() => setQuery("")}>
                                Clear search
                            </Button>
                        </EmptyState>
                    )}
                    {shown.length === 0 && !query && (
                        <EmptyState
                            icon={<Icon name="check" />}
                            title="No tasks here"
                            note="Type above and press Enter to add one."
                        />
                    )}
                    {shown.length > 0 && <TaskList tasks={shown} {...actions} />}
                </div>
                {detail && !opensDialog && <section className="panel">{detail}</section>}
            </div>

            <Dialog
                className="detail-dialog"
                aria-label="Task details"
                isOpen={selected !== undefined && opensDialog}
                onClose={() => setSelectedId(undefined)}
            >
                {opensDialog && detail}
            </Dialog>

            <ConfirmDialog
                title="Clear all completed tasks?"
                note={`Tasks to delete: ${tasks.filter(({ status }) => status === "done").length}. This can't be undone.`}
                confirmLabel="Clear"
                isOpen={isClearing}
                onConfirm={clearDone}
                onClose={() => setIsClearing(false)}
            />

            <ToastRegion>
                {removed && (
                    <Toast
                        key={removed.task.id}
                        message={`Deleted “${removed.task.title}”`}
                        onAction={() => undoRemove(removed)}
                        onClose={() => setRemoved(undefined)}
                    />
                )}
            </ToastRegion>

        </AppShell>
    );
}

type TaskActions = {
    update: (id: number, changes: Partial<Task>) => void;
    remove: (task: Task) => void;
    open: (id: number) => void;
    selectedId: number | undefined;
};

function TaskList({ tasks, ...actions }: TaskActions & { tasks: Task[] }) {
    return DUE_GROUPS.map((name) => {
        const inGroup = tasks.filter((task) => dueGroup(task) === name);
        if (inGroup.length === 0) {
            return null;
        }

        return (
            <section key={name} className="group">
                <h2>{name}</h2>
                {inGroup.map((task) => (
                    <div
                        key={task.id}
                        className="row"
                        data-done={task.status === "done"}
                        data-selected={task.id === actions.selectedId}
                    >
                        <DoneCheckbox task={task} update={actions.update} />
                        <button type="button" className="row-open" onClick={() => actions.open(task.id)}>
                            <span>{task.title}</span>
                            <TaskTags task={task} />
                        </button>
                        <TaskMenu task={task} {...actions} />
                    </div>
                ))}
            </section>
        );
    });
}

function dueGroup({ due, status }: Task): string {
    if (!due) {
        return "No date";
    }

    const days = daysUntil(due);
    if (days < 0) {
        return status === "done" ? "Earlier" : "Overdue";
    }
    if (days === 0) {
        return "Today";
    }
    return days === 1 ? "Tomorrow" : "Later";
}

function TaskDetail({
    task,
    onChange,
    onRemove,
    onClose,
}: {
    task: Task;
    onChange: (changes: Partial<Task>) => void;
    onRemove: () => void;
    onClose: () => void;
}) {
    return (
        <div className="detail">
            <div className="detail-top">
                <ProjectTag name={task.project} />
                <Button icon={<Icon name="trash" />} aria-label="Delete" tooltip="Delete" onClick={onRemove} />
                <Button icon={<Icon name="close" />} aria-label="Close" tooltip="Close" onClick={onClose} />
            </div>
            <input
                className="detail-title"
                aria-label="Task name"
                value={task.title}
                onChange={(event) => onChange({ title: event.target.value })}
            />
            <div className="detail-line">
                Status
                <Select
                    aria-label="Status"
                    value={task.status}
                    onChange={(value) => onChange({ status: value as Status })}
                >
                    {STATUSES.map(({ value, label }) => (
                        <option key={value} value={value}>
                            {label}
                        </option>
                    ))}
                </Select>
            </div>
            <div className="detail-line">
                Date
                <DatePicker aria-label="Date" value={task.due} onChange={(due) => onChange({ due })} />
            </div>
            <div className="detail-line">
                Project
                <Select
                    aria-label="Project"
                    value={task.project}
                    onChange={(value) => onChange({ project: value })}
                >
                    {PROJECTS.map(({ name }) => (
                        <option key={name}>{name}</option>
                    ))}
                </Select>
            </div>
            <div className="detail-line">
                Priority
                <RadioGroup
                    aria-label="Priority"
                    options={PRIORITIES}
                    value={task.priority}
                    onChange={(priority) => onChange({ priority })}
                />
            </div>
            <TextArea
                label="Notes"
                placeholder="Add details or links"
                value={task.note}
                onChange={(value) => onChange({ note: value })}
            />
        </div>
    );
}

function TaskMenu({ task, update, remove }: TaskActions & { task: Task }) {
    return (
        <Menu
            aria-label="More"
            items={[
                {
                    label: "Move to tomorrow",
                    icon: <Icon name="arrowRight" />,
                    onClick: () => update(task.id, { due: daysFromToday(1) }),
                },
                {
                    label: task.priority === "high" ? "Remove priority" : "Make priority",
                    icon: <Icon name="flag" />,
                    onClick: () => update(task.id, { priority: task.priority === "high" ? "normal" : "high" }),
                },
                { label: "Delete", icon: <Icon name="trash" />, variant: "danger", onClick: () => remove(task) },
            ]}
        />
    );
}

function TaskTags({ task }: { task: Task }) {
    return (
        <span className="tags">
            {task.priority === "high" && <Tag color="#d4373c">Priority</Tag>}
            <ProjectTag name={task.project} />
        </span>
    );
}

function DoneCheckbox({ task, update }: { task: Task; update: TaskActions["update"] }) {
    const isDone = task.status === "done";

    return (
        <Checkbox
            checked={isDone}
            onChange={() => update(task.id, { status: isDone ? "todo" : "done" })}
        >
            <span className="unseen">Complete “{task.title}”</span>
        </Checkbox>
    );
}

function ProjectTag({ name }: { name: string }) {
    const project = PROJECTS.find((item) => item.name === name);
    return project && <Tag color={project.color}>{name}</Tag>;
}

function QuickAdd({ onAdd }: { onAdd: (title: string) => void }) {
    const [title, setTitle] = useState("");

    function submit(event: FormEvent) {
        event.preventDefault();
        if (title.trim()) {
            onAdd(title.trim());
            setTitle("");
        }
    }

    return (
        <form className="quick-add" onSubmit={submit}>
            <Icon name="plus" />
            <input
                aria-label="Add a task"
                placeholder="Add a task, then press Enter"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
            />
        </form>
    );
}

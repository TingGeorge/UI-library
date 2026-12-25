import { useEffect, useRef, useState } from "react";
import { KINDS } from "../files/data";
import { Icon } from "../../showcase/icons";
import {
    AppShell,
    FileCard,
    FilePreview,
    Section,
    SidebarItem,
    SidePanel,
    StatusMark,
    Steps,
    Text,
    useMediaQuery,
} from "../../src";
import { TaskComposer } from "./Composer";
import {
    type Attachment,
    countActions,
    createTask,
    describeSteps,
    type Message,
    type Reply,
    SAMPLE_TASKS,
    type Status,
    statusOf,
    type Task,
} from "./data";
import { describeFile, Question, Result, TaskAsk } from "./parts";

const ACTION_MS = 1600;
const NO_ROOM_FOR_PANEL = "(max-width: 900px)";

const GROUPS: { name: string; statuses: Status[] }[] = [
    { name: "Needs you", statuses: ["waiting"] },
    { name: "Working", statuses: ["working", "paused"] },
    { name: "Done", statuses: ["done"] },
];

const PLACEHOLDERS: Record<Status, string> = {
    working: "Add a detail or change direction any time…",
    paused: "Paused. Add something before resuming…",
    waiting: "Or tell me what to do instead…",
    done: "Anything to change?",
};

type Viewed = {
    files: Attachment[];
    id: string;
};

export function AgentPage() {
    const [tasks, setTasks] = useState(SAMPLE_TASKS);
    const [openedId, setOpenedId] = useState<number | undefined>(1);
    const [isResultOpen, setIsResultOpen] = useState(() => !matchMedia(NO_ROOM_FOR_PANEL).matches);
    const [viewed, setViewed] = useState<Viewed>();
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const logEnd = useRef<HTMLDivElement>(null);
    const opensDialog = useMediaQuery(NO_ROOM_FOR_PANEL);
    const [wasDialog, setWasDialog] = useState(opensDialog);

    // A panel that was open must not jump over the page when the window gets narrow
    if (opensDialog !== wasDialog) {
        setWasDialog(opensDialog);
        setIsResultOpen(!opensDialog);
    }

    const task = tasks.find(({ id }) => id === openedId);
    const status = task && statusOf(task);
    const isAnyWorking = tasks.some((item) => statusOf(item) === "working");
    const noteCount = task?.notes.length;

    useEffect(() => {
        if (!isAnyWorking) {
            return;
        }

        const timer = setInterval(() => {
            setTasks((current) =>
                current.map((item) => (statusOf(item) === "working" ? { ...item, done: item.done + 1 } : item)),
            );
        }, ACTION_MS);
        return () => clearInterval(timer);
    }, [isAnyWorking]);

    // A question or an answer must not appear below the edge
    useEffect(() => {
        logEnd.current?.scrollIntoView({ block: "end" });
    }, [openedId, status, noteCount]);

    function open(id: number | undefined) {
        setOpenedId(id);
        setIsResultOpen(!opensDialog);
        if (matchMedia("(max-width: 800px)").matches) {
            setSidebarOpen(false);
        }
    }

    function update(changes: Partial<Task>) {
        setTasks(tasks.map((item) => (item.id === openedId ? { ...item, ...changes } : item)));
    }

    function reply(answer: Reply) {
        if (task) {
            update({ reply: answer, done: answer.isDeclined ? countActions(task.steps) : task.done });
        }
    }

    function send(message: Message) {
        if (task?.ask?.kind === "choice" && status === "waiting" && message.text) {
            reply({ text: message.text, isDeclined: false });
            return;
        }

        if (task) {
            update({ notes: [...task.notes, message] });
            return;
        }

        const id = Math.max(...tasks.map((item) => item.id)) + 1;
        setTasks([createTask(id, message), ...tasks]);
        setOpenedId(id);
    }

    function view(files: Attachment[], id: string) {
        setViewed({ files, id });
    }

    const result = task?.result;
    const done = task?.done ?? 0;
    const hasResult = result?.parts.some(({ after }) => done >= after);
    const isWriting = result?.parts.some(({ after }) => done < after);
    const resultNote = isWriting ? "Writing…" : result?.kind;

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
                    <SidebarItem
                        icon={<Icon name="compose" />}
                        isSelected={openedId === undefined}
                        onClick={() => open(undefined)}
                    >
                        New task
                    </SidebarItem>
                    {GROUPS.map(({ name, statuses }) => {
                        const items = tasks.filter((item) => statuses.includes(statusOf(item)));
                        return (
                            items.length > 0 && (
                                <Section key={name} title={name}>
                                    {items.map((item) => (
                                        <SidebarItem
                                            key={item.id}
                                            icon={<StatusMark status={statusOf(item)} />}
                                            isSelected={item.id === openedId}
                                            onClick={() => open(item.id)}
                                        >
                                            {item.title}
                                        </SidebarItem>
                                    ))}
                                </Section>
                            )
                        );
                    })}
                </>
            }
            header={
                <Text as="h1" kind="heading">
                    {task?.title ?? "New task"}
                </Text>
            }
        >
            <div className="agent">
                <div className="agent-main" data-empty={!task}>
                    <div className="log">
                        {!task && (
                            <Text as="h2" kind="display" className="hello">
                                What should I take care of?
                            </Text>
                        )}
                        {task && status && (
                            <div key={task.id} className="column">
                                <Question text={task.request} files={task.files ?? []} onView={view} />
                                <div className="author">
                                    <Icon name="spark" />
                                    Fieldwork
                                </div>
                                <p>{task.intro}</p>
                                <Steps steps={describeSteps(task)} />
                                {result && hasResult && (
                                    <FileCard
                                        name={result.title}
                                        icon={<Icon name={KINDS.document.icon} />}
                                        color={KINDS.document.color}
                                        note={resultNote}
                                        isOpen={isResultOpen}
                                        onOpen={() => setIsResultOpen(!isResultOpen)}
                                    />
                                )}
                                {task.ask && status === "waiting" && (
                                    <TaskAsk ask={task.ask} onReply={reply} />
                                )}
                                {task.reply && <Question text={task.reply.text} files={[]} onView={view} />}
                                {status === "done" && <p>{task.answer(task.reply)}</p>}
                                {task.notes.map((note, index) => (
                                    <div key={index} className="note">
                                        <Question {...note} onView={view} />
                                        <p className="noted">Added to this task</p>
                                    </div>
                                ))}
                                <div ref={logEnd} className="log-end" />
                            </div>
                        )}
                    </div>
                    <div className="column footer">
                        <TaskComposer
                            key={openedId ?? "new"}
                            placeholder={status ? PLACEHOLDERS[status] : "Describe what you want done…"}
                            status={status}
                            onSend={send}
                            onView={view}
                            onPauseChange={(isPaused) => update({ isPaused })}
                        />
                    </div>
                </div>
                {task && result && (
                    <SidePanel
                        key={task.id}
                        title={result.title}
                        note={resultNote}
                        isOpen={Boolean(hasResult && isResultOpen)}
                        onClose={() => setIsResultOpen(false)}
                        isOverlay={opensDialog}
                    >
                        <Result task={task} />
                    </SidePanel>
                )}
            </div>

            <FilePreview
                files={(viewed?.files ?? []).map(describeFile)}
                openId={viewed?.id}
                onOpenIdChange={(id) => setViewed(viewed && id ? { ...viewed, id } : undefined)}
            />
        </AppShell>
    );
}

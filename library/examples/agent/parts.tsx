import { KINDS } from "../files/data";
import { Icon } from "../../showcase/icons";
import { AskCard, Button, ChoiceList, FileList, TextArea } from "../../src";
import type { Ask, Attachment, Message, Reply, Task } from "./data";

type TaskAskProps = {
    ask: Ask;
    onReply: (reply: Reply) => void;
};

export function TaskAsk({ ask, onReply }: TaskAskProps) {
    if (ask.kind === "choice") {
        return (
            <AskCard title={ask.title}>
                <ChoiceList options={ask.options} onChange={(text) => onReply({ text, isDeclined: false })} />
            </AskCard>
        );
    }

    return (
        <AskCard
            title={ask.title}
            actions={
                <>
                    <Button
                        variant="outlined"
                        onClick={() => onReply({ text: "Don't send it", isDeclined: true })}
                    >
                        Don't send
                    </Button>
                    <Button variant="primary" onClick={() => onReply({ text: "Send it", isDeclined: false })}>
                        Send
                    </Button>
                </>
            }
        >
            <dl>
                <dt>To</dt>
                <dd>{ask.to}</dd>
                <dt>Subject</dt>
                <dd>{ask.subject}</dd>
            </dl>
            <TextArea label="Message, edit it here" defaultValue={ask.body} />
        </AskCard>
    );
}

/** What the person said, with the files that came along. */
type QuestionProps = Message & {
    onView: (files: Attachment[], id: string) => void;
};

export function Question({ text, files, onView }: QuestionProps) {
    return (
        <div className="question">
            {files.length > 0 && (
                <FileList files={files.map(describeFile)} onOpen={(id) => onView(files, id)} />
            )}
            {text && <p>{text}</p>}
        </div>
    );
}

export function describeFile({ id, name, image, kind }: Attachment) {
    return {
        id,
        name,
        image,
        icon: <Icon name={KINDS[kind].icon} />,
        color: KINDS[kind].color,
        note: KINDS[kind].name,
    };
}

export function Result({ task }: { task: Task }) {
    const total = task.result?.parts.length ?? 0;
    const ready = task.result?.parts.filter(({ after }) => task.done >= after) ?? [];

    return (
        <article className="result">
            {ready.map(({ content }, index) => (
                <div key={index} className="result-part">
                    {content}
                </div>
            ))}
            {ready.length < total && <div className="result-writing" aria-hidden="true" />}
        </article>
    );
}

import { useEffect, useRef } from "react";
import { CiteMark, Composer, Quote, SidebarItem, SourceList, WorkingText } from "../../src";
import { type Answer, type Source, SUGGESTIONS } from "./answer";
import type { Note } from "./data";

export type Message = {
    question: string;
    quote?: string;
    /** Undefined while the notes are being read. */
    answer?: Answer;
};

type AskLogProps = {
    messages: Message[];
    notes: Note[];
    hasSuggestions: boolean;
    onSend: (question: string) => void;
    cited: Source | undefined;
    onCite: (source: Source) => void;
};

export function AskLog({ messages, notes, hasSuggestions, onSend, cited, onCite }: AskLogProps) {
    const endRef = useRef<HTMLDivElement>(null);
    const lastAnswer = messages.at(-1)?.answer;

    useEffect(() => {
        if (messages.length > 0) {
            endRef.current?.scrollIntoView({ block: "end" });
        }
    }, [messages.length, lastAnswer]);

    return (
        <div className="ask-log">
            {messages.length === 0 && (
                <div className="ask-start">
                    <p>Answers come from your notes and show where they were found.</p>
                    {hasSuggestions &&
                        SUGGESTIONS.map((question) => (
                            <SidebarItem key={question} onClick={() => onSend(question)}>
                                {question}
                            </SidebarItem>
                        ))}
                </div>
            )}
            {messages.map(({ question, quote, answer }, index) => (
                <section key={index}>
                    <div className="question">
                        {quote && <Quote text={quote} />}
                        <p>{question}</p>
                    </div>
                    <div role="status">
                        {!answer && <WorkingText>Reading your notes…</WorkingText>}
                        {answer && <AnswerText answer={answer} notes={notes} cited={cited} onCite={onCite} />}
                    </div>
                </section>
            ))}
            <div ref={endRef} className="ask-end" />
        </div>
    );
}

type AskComposerProps = {
    draft: string;
    onDraftChange: (text: string) => void;
    quote: string | undefined;
    onQuoteRemove: () => void;
    onSend: (question: string) => void;
};

export function AskComposer({ draft, onDraftChange, quote, onQuoteRemove, onSend }: AskComposerProps) {
    const boxRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (quote) {
            boxRef.current?.querySelector("textarea")?.focus();
        }
    }, [quote]);

    return (
        <div ref={boxRef}>
            {quote && <Quote text={quote} onRemove={onQuoteRemove} />}
            <Composer
                value={draft}
                onChange={onDraftChange}
                placeholder={quote ? "Ask about this text…" : "Ask your notes…"}
                onSend={() => onSend(draft.trim())}
            />
        </div>
    );
}

type AnswerTextProps = {
    answer: Answer;
    notes: Note[];
    cited: Source | undefined;
    onCite: (source: Source) => void;
};

function AnswerText({ answer, notes, cited, onCite }: AnswerTextProps) {
    const sources = answer.sources.map(({ noteId, text }) => ({
        title: notes.find(({ id }) => id === noteId)?.title || "Untitled",
        text,
    }));
    const openedIndex = answer.sources.findIndex(({ text }) => text === cited?.text);

    return (
        <>
            {answer.paragraphs.map((paragraph) => (
                <p key={paragraph}>
                    {/* Every second part is the number between the brackets */}
                    {paragraph.split(/ ?\[(\d)\]/).map((part, index) => {
                        if (index % 2 === 0) {
                            return part;
                        }

                        const source = Number(part) - 1;
                        return (
                            <CiteMark
                                key={index}
                                number={Number(part)}
                                title={sources[source].title}
                                isOpen={source === openedIndex}
                                onOpen={() => onCite(answer.sources[source])}
                            />
                        );
                    })}
                </p>
            ))}
            {sources.length > 0 && (
                <SourceList
                    sources={sources}
                    openIndex={openedIndex}
                    onOpen={(index) => onCite(answer.sources[index])}
                />
            )}
        </>
    );
}

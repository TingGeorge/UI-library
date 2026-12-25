import { type ComponentProps, type FormEvent, type ReactNode, useState } from "react";
import { Button } from "./Button";
import { Icon } from "./Icon";
import { useWords } from "./words";

type AskCardProps = ComponentProps<"section"> & {
    title: string;
    /** What it is about. A `<dl>` becomes two neat columns. */
    children: ReactNode;
    /** The buttons at the bottom right. The main one goes last. */
    actions?: ReactNode;
};

/** The work waits here. Keep other blocks around it unframed, so it stands out. */
export function AskCard({ title, children, actions, className = "", ...props }: AskCardProps) {
    return (
        <section className={`ui-ask ${className}`} aria-label={title} {...props}>
            <strong>{title}</strong>
            {children}
            {actions && <div className="ui-ask-actions">{actions}</div>}
        </section>
    );
}

type ChoiceListProps = {
    options: {
        label: string;
        note?: ReactNode;
    }[];
    /** The answer from before, for when someone comes back to it. */
    value?: string;
    /** Gets the label of an option, or what the person wrote instead. Also called when it is the same one. */
    onChange: (answer: string) => void;
    /** The field for an answer that is not in the list. */
    hasOther?: boolean;
};

/** One click answers. */
export function ChoiceList({ options, value, onChange, hasOther = true }: ChoiceListProps) {
    const words = useWords();
    const isFromList = options.some(({ label }) => label === value);
    const [other, setOther] = useState(isFromList ? "" : (value ?? ""));

    function submit(event: FormEvent) {
        event.preventDefault();
        if (other.trim()) {
            onChange(other.trim());
        }
    }

    return (
        <>
            <div className="ui-choices">
                {options.map(({ label, note }) => (
                    <button
                        key={label}
                        type="button"
                        aria-pressed={value === undefined ? undefined : label === value}
                        onClick={() => onChange(label)}
                    >
                        <span>{label}</span>
                        {note && <small>{note}</small>}
                        <Icon name="next" />
                    </button>
                ))}
            </div>
            {hasOther && (
                <form className="ui-choice-other" onSubmit={submit}>
                    <input
                        aria-label={words.ownAnswer}
                        placeholder={words.writeOwnAnswer}
                        value={other}
                        onChange={(event) => setOther(event.target.value)}
                    />
                    <Button type="submit" variant="outlined" disabled={!other.trim()}>
                        {words.reply}
                    </Button>
                </form>
            )}
        </>
    );
}

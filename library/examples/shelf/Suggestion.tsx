import { Icon } from "../../showcase/icons";
import { Button, Dot, Select } from "../../src";

type SuggestionProps = {
    /** What it is about. Only read out loud. */
    name: string;
    choices: {
        id: string;
        name: string;
        color: string;
    }[];
    /** One id is a clear suggestion, more are a question. With none the person chooses from the whole list. */
    suggested: string[];
    /** Set when the person picked another one than the clear suggestion, but did not accept yet. */
    value?: string;
    onChange: (id: string) => void;
    onAccept: (id: string) => void;
    onDismiss: () => void;
    dismissLabel?: string;
    placeholder?: string;
};

/** Put together from the library's parts, and only for this app. Goes into an `ItemRow`. */
export function Suggestion({
    name,
    choices,
    suggested,
    value = suggested[0],
    onChange,
    onAccept,
    onDismiss,
    dismissLabel = "Dismiss",
    placeholder = "Choose…",
}: SuggestionProps) {
    const options = choices.map((choice) => (
        <option key={choice.id} value={choice.id}>
            {choice.name}
        </option>
    ));

    if (suggested.length === 0) {
        return (
            <Select
                aria-label={`${placeholder} ${name}`}
                value=""
                onChange={onAccept}
            >
                <option value="" disabled hidden>
                    {placeholder}
                </option>
                {options}
            </Select>
        );
    }

    return (
        <>
            {suggested.length === 1 && (
                <>
                    <Dot color={findChoice(choices, value).color} />
                    <Select
                        aria-label={`Suggestion for ${name}`}
                        value={value}
                        onChange={onChange}
                    >
                        {options}
                    </Select>
                    <Button variant="outlined" onClick={() => onAccept(value)}>
                        Accept
                    </Button>
                </>
            )}
            {suggested.length > 1 &&
                suggested.map((id) => {
                    const choice = findChoice(choices, id);
                    return (
                        <Button
                            key={id}
                            variant="outlined"
                            icon={<Dot color={choice.color} />}
                            onClick={() => onAccept(id)}
                        >
                            {choice.name}
                        </Button>
                    );
                })}
            <Button
                className="suggestion-dismiss"
                icon={<Icon name="close" />}
                aria-label={`${dismissLabel}: ${name}`}
                tooltip={dismissLabel}
                onClick={onDismiss}
            />
        </>
    );
}

function findChoice(choices: SuggestionProps["choices"], id: string) {
    const choice = choices.find((item) => item.id === id);
    if (!choice) {
        throw new Error(`"${id}" is not one of the choices`);
    }
    return choice;
}

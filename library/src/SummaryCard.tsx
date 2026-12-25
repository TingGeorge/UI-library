import { Button } from "./Button";
import { Card, type CardProps } from "./Card";
import { Icon } from "./Icon";
import { WorkingText } from "./WorkingText";
import { useWords } from "./words";

type SummaryCardProps = Partial<Omit<CardProps, "actions">> & {
    /** Shows instead of the text while it is being written, such as "Reading the new items…". */
    working?: string;
    /** Adds the button. Leave it out when the app keeps the summary up to date by itself. */
    onUpdate?: () => void;
    updateLabel?: string;
};

/**
 * A `Card` made ready for text that the AI wrote. Sources are up to the app: `CiteMark` in the text,
 * a folded `SourceList` below it, or none.
 */
export function SummaryCard({
    title,
    icon = <Icon name="spark" />,
    children,
    working,
    onUpdate,
    updateLabel,
    ...props
}: SummaryCardProps) {
    const words = useWords();

    return (
        <Card
            title={title ?? words.summary}
            icon={icon}
            actions={onUpdate && !working && <Button onClick={onUpdate}>{updateLabel ?? words.update}</Button>}
            {...props}
        >
            <div className="ui-summary" role="status">
                {working ? <WorkingText>{working}</WorkingText> : children}
            </div>
        </Card>
    );
}

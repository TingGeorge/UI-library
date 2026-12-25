import type { ComponentProps, ReactNode } from "react";
import { Icon } from "./Icon";
import { type Status, StatusMark } from "./StatusMark";
import { useWords } from "./words";

type StepsProps = Omit<ComponentProps<"details">, "children"> & {
    steps: {
        title: ReactNode;
        status: Status;
        /** What it did so far, one line each. While it works, the last one is happening now. */
        lines?: ReactNode[];
    }[];
};

/** The whole plan is visible from the start. A finished step folds, and opens again on a click. */
export function Steps({ steps, className = "", ...props }: StepsProps) {
    const words = useWords();
    const doneCount = steps.filter(({ status }) => status === "done").length;
    const isFinished = steps.every(({ status }) => status === "done" || status === "skipped");

    return (
        <details className={`ui-steps ${className}`} open={!isFinished} {...props}>
            <summary>
                {isFinished ? words.completedSteps(doneCount) : words.steps}
                <Icon name="down" />
            </summary>
            <ol>
                {steps.map(({ title, status, lines = [] }, stepIndex) => {
                    if (status === "next" || status === "skipped") {
                        return (
                            <li key={stepIndex} className="ui-step-next">
                                <StatusMark status={status} />
                                {title}
                                {status === "skipped" && <small>{words.skipped}</small>}
                            </li>
                        );
                    }

                    return (
                        <li key={stepIndex}>
                            <StatusMark status={status} />
                            <details open={status !== "done"}>
                                <summary>
                                    {title}
                                    <Icon name="down" />
                                </summary>
                                <ul>
                                    {lines.map((line, index) => (
                                        <li
                                            key={index}
                                            data-running={status === "working" && index === lines.length - 1}
                                        >
                                            {line}
                                        </li>
                                    ))}
                                </ul>
                            </details>
                        </li>
                    );
                })}
            </ol>
        </details>
    );
}

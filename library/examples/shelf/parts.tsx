import { Select, Tag, Text } from "../../src";
import { COLLECTIONS, type Item } from "./data";

type ItemDetailsProps = {
    item: Item;
    choices: {
        id: string;
        name: string;
    }[];
    onMove: (collection: string) => void;
};

export function ItemDetails({ item, choices, onMove }: ItemDetailsProps) {
    const isRead = item.stage !== "new";
    const isFiled = item.stage === "filed";
    const date = item.added.toLocaleDateString("en-US", { month: "short", day: "numeric" });

    return (
        <article className="details">
            {item.image && <img src={item.image} alt="" />}
            <Text kind="small" className="details-origin">
                {item.origin}, {date}
            </Text>
            {!isRead && <p>Not read yet. Organize the inbox to get a summary.</p>}
            {isRead && (
                <>
                    <p>{item.summary}</p>
                    {item.points.length > 0 && (
                        <ul>
                            {item.points.map((point) => (
                                <li key={point}>{point}</li>
                            ))}
                        </ul>
                    )}
                </>
            )}
            {isRead && item.tags.length > 0 && (
                <div className="details-tags">
                    {item.tags.map((tag) => (
                        <Tag key={tag} color="#696b71">
                            {tag}
                        </Tag>
                    ))}
                </div>
            )}
            <Text as="h3" kind="heading">
                Collection
            </Text>
            <Select
                aria-label="Collection"
                value={isFiled ? item.collection : ""}
                onChange={onMove}
            >
                {!isFiled && (
                    <option value="" disabled hidden>
                        Move to…
                    </option>
                )}
                {choices.map(({ id, name }) => (
                    <option key={id} value={id}>
                        {name}
                    </option>
                ))}
            </Select>
            {item.stage === "suggested" && (
                <Text kind="note" className="details-reason">
                    {describeSuggestion(item)}
                </Text>
            )}
        </article>
    );
}

export function nameOf(collection: string): string {
    return COLLECTIONS.find(({ id }) => id === collection)?.name ?? collection;
}

/** For the top of a summary. */
export function describeSource(count: number, newCount: number): string {
    if (count === 0) {
        return `${newCount} items, no summary yet`;
    }
    if (newCount > 0) {
        return newCount === 1 ? "1 new item since" : `${newCount} new items since`;
    }
    return count === 1 ? "From 1 item" : `From ${count} items`;
}

function describeSuggestion({ options, reason }: Item): string {
    if (options.length === 0) {
        return reason;
    }
    return `Suggested: ${options.map(nameOf).join(" or ")}. ${reason}`;
}

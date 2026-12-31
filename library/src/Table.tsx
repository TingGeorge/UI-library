import type { ComponentProps, ReactNode } from "react";
import { Checkbox } from "./Checkbox";
import { FileName } from "./FileName";
import { Icon } from "./Icon";
import { Thumbnail, type ThumbnailProps } from "./Thumbnail";
import { useWords } from "./words";

/** Only a file has an ending that must stay readable when its name is too long. */
const FILE_ENDING = /\.[a-z0-9]{1,5}$/i;

type TableSort<Key> = {
    key: Key;
    isDescending: boolean;
};

type TableRow<Id> = ThumbnailProps & {
    id: Id;
    name: string;
    /** Goes under the name when there is no room for the other columns. */
    note?: ReactNode;
    /** What the other columns show, by the key of the column. */
    cells: Record<string, ReactNode>;
    actions?: ReactNode;
};

type TableProps<Key, Id> = Omit<ComponentProps<"table">, "children"> & {
    /** The first one is the name and takes the room that is left. */
    columns: {
        key: Key;
        label: ReactNode;
        width?: number;
    }[];
    /** Already in order: the app sorts them. */
    rows: TableRow<Id>[];
    /** Both together make the titles clickable. */
    sort?: TableSort<Key>;
    onSortChange?: (sort: TableSort<Key>) => void;
    /** Adds the checkboxes. */
    onSelectedIdsChange?: (ids: Id[]) => void;
    selectedIds?: Id[];
    /** The row whose details are showing. */
    openId?: Id;
    /** Leave it out for rows that are only there to read. */
    onOpen?: (id: Id) => void;
};

export function Table<Key extends string, Id extends string | number>({
    columns,
    rows,
    sort,
    onSortChange,
    selectedIds = [],
    onSelectedIdsChange,
    openId,
    onOpen,
    className = "",
    ...props
}: TableProps<Key, Id>) {
    const words = useWords();
    const extraColumns = columns.slice(1);
    const hasActions = rows.some(({ actions }) => actions);
    const selected = new Set(selectedIds);
    const areAllSelected = rows.length > 0 && rows.every(({ id }) => selected.has(id));

    function changeSort(key: Key) {
        onSortChange?.({ key, isDescending: sort?.key === key && !sort.isDescending });
    }

    function toggle(id: Id) {
        const others = selectedIds.filter((other) => other !== id);
        onSelectedIdsChange?.(selectedIds.includes(id) ? others : [...selectedIds, id]);
    }

    return (
        <div className="ui-table-box">
            <table className={`ui-table ${className}`} {...props}>
                <thead>
                    <tr>
                        {onSelectedIdsChange && (
                            <th className="ui-table-check">
                                <Checkbox
                                    checked={areAllSelected}
                                    onChange={() => onSelectedIdsChange(areAllSelected ? [] : rows.map(({ id }) => id))}
                                >
                                    <span className="ui-unseen">{words.selectAll}</span>
                                </Checkbox>
                            </th>
                        )}
                        {columns.map(({ key, label, width }, index) => (
                            <th
                                key={key}
                                className={index > 0 ? "ui-table-extra" : undefined}
                                style={{ width }}
                                aria-sort={sort?.key === key ? sortName(sort) : undefined}
                            >
                                {!onSortChange && label}
                                {onSortChange && (
                                    <button type="button" onClick={() => changeSort(key)}>
                                        {label}
                                        <Icon name="down" />
                                    </button>
                                )}
                            </th>
                        ))}
                        {hasActions && (
                            <th className="ui-table-actions">
                                <span className="ui-unseen">{words.actions}</span>
                            </th>
                        )}
                    </tr>
                </thead>
                <tbody>
                    {rows.map(({ id, name, note, cells, actions, ...thumbnail }) => (
                        <tr key={id} data-selected={selected.has(id)} data-opened={id === openId}>
                            {onSelectedIdsChange && (
                                <td className="ui-table-check">
                                    <Checkbox checked={selected.has(id)} onChange={() => toggle(id)}>
                                        <span className="ui-unseen">{words.select(name)}</span>
                                    </Checkbox>
                                </td>
                            )}
                            <td>
                                <NameCell onOpen={onOpen && (() => onOpen(id))}>
                                    {(thumbnail.image || thumbnail.icon) && <Thumbnail {...thumbnail} />}
                                    <span>
                                        {FILE_ENDING.test(name) ? (
                                            <FileName name={name} />
                                        ) : (
                                            <span className="ui-table-name" title={name}>
                                                {name}
                                            </span>
                                        )}
                                        <small>{note}</small>
                                    </span>
                                </NameCell>
                            </td>
                            {extraColumns.map(({ key }) => (
                                <td key={key} className="ui-table-extra">
                                    {cells[key]}
                                </td>
                            ))}
                            {hasActions && (
                                <td className="ui-table-actions">
                                    <div>{actions}</div>
                                </td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function NameCell({ onOpen, children }: { onOpen: (() => void) | undefined; children: ReactNode }) {
    if (!onOpen) {
        return <div className="ui-table-open">{children}</div>;
    }
    return (
        <button type="button" className="ui-table-open" onClick={onOpen}>
            {children}
        </button>
    );
}

function sortName({ isDescending }: TableSort<string>): "ascending" | "descending" {
    return isDescending ? "descending" : "ascending";
}

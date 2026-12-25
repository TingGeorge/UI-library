export type SearchOption = {
    value: string;
    label: string;
    /** Behind the name, such as a country. It can be searched too. */
    note?: string;
};

/** Names that start with what was typed come first. */
export function findMatches(options: SearchOption[], query: string): SearchOption[] {
    const typed = simplify(query);
    const startsWithIt = options.filter(({ label }) => simplify(label).startsWith(typed));
    const containsIt = options.filter(
        ({ label, note = "" }) =>
            !simplify(label).startsWith(typed) && simplify(`${label} ${note}`).includes(typed),
    );
    return [...startsWithIt, ...containsIt];
}

/** "sao" also finds "São Paulo". */
function simplify(text: string): string {
    return text
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "")
        .trim()
        .toLowerCase();
}

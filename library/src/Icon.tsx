const PATHS = {
    calendar: "M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM4 10h16M8 3v4M16 3v4",
    close: "M6 6l12 12M18 6 6 18",
    dots: "M5 12h.01M12 12h.01M19 12h.01",
    down: "m6 9 6 6 6-6",
    minus: "M5 12h14",
    grip: "M5 9.5h14M5 14.5h14",
    mic: "M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3ZM6 11a6 6 0 0 0 12 0M12 17v4",
    next: "M9 5l7 7-7 7",
    pause: "M9 6v12M15 6v12",
    plus: "M5 12h14M12 5v14",
    previous: "M15 5l-7 7 7 7",
    search: "M16 10a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Zm-2 5 6 6",
    send: "M12 20V4M5 11l7-7 7 7",
    sliders: "M4 8h9M19 8h1M4 16h1M11 16h9M19 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM11 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
    spark: "M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10Z",
    stop: "M8 7h8a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z",
};

/** Only the few that the components need themselves. An app draws the others in the same way. */
export function Icon({ name }: { name: keyof typeof PATHS }) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={PATHS[name]} />
        </svg>
    );
}

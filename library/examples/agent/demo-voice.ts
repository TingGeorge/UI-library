/** Syllables of uneven length and strength, in phrases with a breath between them. */
export function createDemoVoice(): (now: number) => number {
    let start = 0;
    let length = 0;
    let strength = 0;
    let syllablesLeft = 0;

    return (now) => {
        if (now >= start + length) {
            start = now;
            if (syllablesLeft === 0) {
                syllablesLeft = Math.round(randomBetween(4, 11));
                length = randomBetween(300, 800);
                strength = 0;
            } else {
                syllablesLeft -= 1;
                length = randomBetween(110, 280);
                strength = randomBetween(0.25, 1);
            }
        }
        return strength * Math.sin((Math.PI * (now - start)) / length);
    };
}

function randomBetween(low: number, high: number): number {
    return low + Math.random() * (high - low);
}

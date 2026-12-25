import { useState } from "react";
import lookout from "../examples/agent/images/lookout.jpg";
import { Avatar, AvatarGroup, Rating, RatingBars, Stack, StarPicker, Stars, Text } from "../src";
import { Example } from "./pages";

const PEOPLE = [
    { name: "Lin Chen", image: lookout },
    { name: "Maya Torres" },
    { name: "Owen Reed" },
    { name: "Ida Moreau" },
    { name: "Tomas Reed" },
];

const RATINGS = [5, 5, 5, 4, 5, 3, 5, 4, 5, 2];

export function PeoplePage() {
    const [stars, setStars] = useState<number>();

    return (
        <>
            <Example
                title="Avatars"
                note="Three sizes. Without a photo they show the first letter of the name."
            >
                <Avatar name="Lin Chen" image={lookout} size="large" />
                <Avatar name="Maya Torres" size="large" />
                <Avatar name="Maya Torres" />
                <Avatar name="Owen" />
                <Avatar name="美玲" />
                <Avatar name="Maya Torres" size="small" />
            </Example>
            <Example title="Avatar and name" note="Put the name next to it yourself, so screen readers can read it.">
                <Stack direction="row" gap={12}>
                    <Avatar name="Maya Torres" size="large" />
                    <Stack gap={0}>
                        <Stack direction="row" gap={8}>
                            <Text kind="heading">Maya Torres</Text>
                            <Rating value={4.3} count={10} />
                        </Stack>
                        <Text kind="note">Answers the same day</Text>
                    </Stack>
                </Stack>
            </Example>
            <Example title="Several people" note="The rest becomes a number. Screen readers still read every name.">
                <AvatarGroup people={PEOPLE.slice(0, 2)} />
                <AvatarGroup people={PEOPLE} />
                <AvatarGroup people={PEOPLE} size="medium" />
            </Example>
            <Example
                title="Stars"
                note="Stars can be partly full. Next to a name, one star and a number take less room."
            >
                <Stars value={5} />
                <Stars value={3.5} />
                <Rating value={3.5} />
                <Rating value={4.8} count={126} />
            </Example>
            <Example title="Score spread" note="How many ratings each number of stars has.">
                <RatingBars className="ratings" ratings={RATINGS} />
            </Example>
            <Example title="Give stars" note="They light up on hover. The left and right keys work too.">
                <StarPicker aria-label="How was the book?" value={stars} onChange={setStars} />
            </Example>
        </>
    );
}

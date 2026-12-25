import { Button } from "../src";
import { Icon } from "./icons";

type PinButtonProps = {
    pinned: boolean;
    onChange: (pinned: boolean) => void;
};

export function PinButton({ pinned, onChange }: PinButtonProps) {
    return (
        <Button
            icon={<Icon name="pin" />}
            aria-label="Pin"
            aria-pressed={pinned}
            tooltip={pinned ? "Unpin" : "Pin"}
            onClick={() => onChange(!pinned)}
        />
    );
}

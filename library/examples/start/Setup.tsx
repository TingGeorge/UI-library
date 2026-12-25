import { type FormEvent, type ReactNode, useRef, useState } from "react";
import { Icon, type IconName } from "../../showcase/icons";
import {
    Avatar,
    Button,
    ChoiceList,
    FocusScreen,
    ItemList,
    ItemRow,
    Progress,
    SettingRow,
    Stack,
    Switch,
    Tag,
    TextField,
    WordsProvider,
    WorkingText,
} from "../../src";

export const LAST_STEP = 4;
const CONNECTING_MS = 1400;

export const NEEDS: { name: string; note: string; icon: IconName }[] = [
    { name: "Notes", note: "Write, and find it again", icon: "file" },
    { name: "Calendar", note: "Your days next to your notes", icon: "calendar" },
    { name: "Photos", note: "Pictures from every trip", icon: "image" },
    { name: "Assistant", note: "Ask about anything you saved", icon: "spark" },
];

const SOURCES: { name: string; note: string; icon: IconName }[] = [
    { name: "Calendar", note: "Dates and invitations", icon: "calendar" },
    { name: "Files on this Mac", note: "Only the folders you pick", icon: "folder" },
    { name: "Contacts", note: "Names for the people in your notes", icon: "person" },
];

export type Profile = {
    name: string;
    photo?: string;
    purpose?: string;
    needs: string[];
    connected: string[];
};

type SetupProps = {
    step: number;
    profile: Profile;
    onChange: (changes: Partial<Profile>) => void;
    onNext: () => void;
    onBack: () => void;
};

export function Setup({ step, ...props }: SetupProps) {
    const top = <Progress label="Setup" value={step} max={LAST_STEP} text={`Step ${step} of ${LAST_STEP}`} />;
    const shared = { ...props, top };

    return (
        <>
            {step === 1 && <NameStep {...shared} />}
            {step === 2 && <PurposeStep {...shared} />}
            {step === 3 && <NeedsStep {...shared} />}
            {step === 4 && <ConnectStep {...shared} />}
        </>
    );
}

type StepProps = Omit<SetupProps, "step"> & {
    top: ReactNode;
};

function NameStep({ top, profile, onChange, onNext, onBack }: StepProps) {
    const fileRef = useRef<HTMLInputElement>(null);

    function submit(event: FormEvent) {
        event.preventDefault();
        onNext();
    }

    function choosePhoto(file: File | undefined) {
        if (file) {
            onChange({ photo: URL.createObjectURL(file) });
        }
    }

    return (
        <FocusScreen
            header={top}
            title="What should we call you?"
            note="Only people you share with see this."
            footer={
                <StepButtons onBack={onBack}>
                    <Button type="submit" form="name" variant="primary" disabled={!profile.name.trim()}>
                        Continue
                    </Button>
                </StepButtons>
            }
        >
            <form id="name" onSubmit={submit}>
                <Stack className="step-body" gap={16}>
                    <TextField
                        label="Name"
                        autoComplete="name"
                        autoFocus
                        value={profile.name}
                        onChange={(value) => onChange({ name: value })}
                    />
                    <Stack direction="row" gap={12}>
                        <Avatar name={profile.name || "?"} image={profile.photo} size="large" />
                        <Button variant="outlined" onClick={() => fileRef.current?.click()}>
                            {profile.photo ? "Change photo" : "Add a photo"}
                        </Button>
                        {profile.photo && <Button onClick={() => onChange({ photo: undefined })}>Remove</Button>}
                        <input
                            ref={fileRef}
                            type="file"
                            accept="image/*"
                            aria-label="Photo"
                            hidden
                            onChange={(event) => choosePhoto(event.target.files?.[0])}
                        />
                    </Stack>
                </Stack>
            </form>
        </FocusScreen>
    );
}

function PurposeStep({ top, profile, onChange, onNext, onBack }: StepProps) {
    return (
        <FocusScreen
            header={top}
            title="What is it for?"
            note="We start you off with a few pages that fit."
            footer={
                <StepButtons onBack={onBack}>
                    {profile.purpose ? (
                        <Button variant="primary" onClick={onNext}>
                            Continue
                        </Button>
                    ) : (
                        <Button onClick={onNext}>Skip</Button>
                    )}
                </StepButtons>
            }
        >
            <Stack className="step-body" gap={12}>
                <WordsProvider words={{ writeOwnAnswer: "Or something else…", reply: "Continue" }}>
                    <ChoiceList
                        options={[
                            { label: "Work", note: "Projects, meetings and plans" },
                            { label: "Study", note: "Classes, reading and deadlines" },
                            { label: "My own things", note: "Trips, recipes and ideas" },
                        ]}
                        value={profile.purpose}
                        onChange={(purpose) => {
                            onChange({ purpose });
                            onNext();
                        }}
                    />
                </WordsProvider>
            </Stack>
        </FocusScreen>
    );
}

function NeedsStep({ top, profile, onChange, onNext, onBack }: StepProps) {
    function toggle(name: string, isOn: boolean) {
        const others = profile.needs.filter((other) => other !== name);
        onChange({ needs: isOn ? [...others, name] : others });
    }

    return (
        <FocusScreen
            header={top}
            title="What do you need?"
            note="You can change this later in Settings."
            footer={
                <StepButtons onBack={onBack}>
                    <Button variant="primary" onClick={onNext}>
                        Continue
                    </Button>
                </StepButtons>
            }
        >
            <div className="step-body">
                {NEEDS.map(({ name, note }) => (
                    <SettingRow key={name} name={name} note={note}>
                        <Switch
                            checked={profile.needs.includes(name)}
                            onChange={(isOn) => toggle(name, isOn)}
                        />
                    </SettingRow>
                ))}
            </div>
        </FocusScreen>
    );
}

function ConnectStep({ top, profile, onChange, onNext, onBack }: StepProps) {
    const [connecting, setConnecting] = useState<string>();

    // Stands in for the real thing, which asks for permission
    function connect(name: string) {
        setConnecting(name);
        setTimeout(() => {
            setConnecting(undefined);
            onChange({ connected: [...profile.connected, name] });
        }, CONNECTING_MS);
    }

    return (
        <FocusScreen
            header={top}
            title="Bring your things along"
            note="Everything stays on this Mac."
            footer={
                <StepButtons onBack={onBack}>
                    {profile.connected.length === 0 && <Button onClick={onNext}>Skip</Button>}
                    <Button variant="primary" disabled={profile.connected.length === 0} onClick={onNext}>
                        Finish
                    </Button>
                </StepButtons>
            }
        >
            <div className="step-body">
                <ItemList>
                    {SOURCES.map(({ name, note, icon }) => (
                        <ItemRow key={name} name={name} note={note} icon={<Icon name={icon} />} color="var(--ui-muted)">
                            {profile.connected.includes(name) && <Tag color="#5b8570">Connected</Tag>}
                            {name === connecting && <WorkingText>Connecting…</WorkingText>}
                            {name !== connecting && !profile.connected.includes(name) && (
                                <Button
                                    variant="outlined"
                                    aria-label={`Connect ${name}`}
                                    disabled={connecting !== undefined}
                                    onClick={() => connect(name)}
                                >
                                    Connect
                                </Button>
                            )}
                        </ItemRow>
                    ))}
                </ItemList>
            </div>
        </FocusScreen>
    );
}

type StepButtonsProps = {
    onBack: () => void;
    /** What goes on. The main one goes last. */
    children: ReactNode;
};

function StepButtons({ onBack, children }: StepButtonsProps) {
    return (
        <>
            <Button onClick={onBack}>Back</Button>
            <Stack direction="row" gap={8}>
                {children}
            </Stack>
        </>
    );
}

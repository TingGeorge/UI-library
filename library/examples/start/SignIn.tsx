import { type FormEvent, useEffect, useEffectEvent, useState } from "react";
import { Button, Divider, FocusScreen, Stack, Text, TextField, WorkingText } from "../../src";

const CODE_LENGTH = 6;
const WRONG_CODE = "000000";
const CHECKING_MS = 900;

type WelcomeProps = {
    onStart: () => void;
    onSignIn: () => void;
};

export function Welcome({ onStart, onSignIn }: WelcomeProps) {
    return (
        <FocusScreen
            title="Welcome to Fieldwork"
            note="A quiet place for your notes, ideas and works in progress."
            isCentered
        >
            <Stack gap={8}>
                <Button isWide variant="primary" onClick={onStart}>
                    Get started
                </Button>
                <Button isWide onClick={onSignIn}>
                    I already have an account
                </Button>
            </Stack>
        </FocusScreen>
    );
}

type SignInProps = {
    isNew: boolean;
    email: string;
    onEmailChange: (email: string) => void;
    /** With a code by email, or straight away with another account. */
    onContinue: (way: "email" | "account") => void;
    /** Between signing in and making an account. */
    onSwitch: () => void;
};

export function SignIn({ isNew, email, onEmailChange, onContinue, onSwitch }: SignInProps) {
    const [error, setError] = useState<string>();

    function submit(event: FormEvent) {
        event.preventDefault();
        if (/^\S+@\S+\.\S+$/.test(email.trim())) {
            onContinue("email");
        } else {
            setError("Use a full address, such as name@example.com.");
        }
    }

    return (
        <FocusScreen
            title={isNew ? "Create your account" : "Welcome back"}
            note={isNew ? "No password needed. We send you a code." : "We send a code to your email."}
        >
            <form noValidate onSubmit={submit}>
                <Stack gap={16}>
                    <TextField
                        label="Email"
                        type="email"
                        autoComplete="email"
                        placeholder="name@example.com"
                        autoFocus
                        value={email}
                        error={error}
                        onChange={(value) => {
                            onEmailChange(value);
                            setError(undefined);
                        }}
                    />
                    <Button isWide type="submit" variant="primary">
                        Continue
                    </Button>
                </Stack>
            </form>
            <Divider>or</Divider>
            <Stack gap={8}>
                <Button isWide variant="outlined" onClick={() => onContinue("account")}>
                    Continue with Apple
                </Button>
                <Button isWide variant="outlined" onClick={() => onContinue("account")}>
                    Continue with Google
                </Button>
            </Stack>
            <Stack direction="row" gap={0} justify="center">
                <Text kind="note">{isNew ? "Already have an account?" : "New here?"}</Text>
                <Button onClick={onSwitch}>{isNew ? "Sign in" : "Create an account"}</Button>
            </Stack>
        </FocusScreen>
    );
}

type EnterCodeProps = {
    email: string;
    onDone: () => void;
    onBack: () => void;
    onSendAgain: () => void;
};

export function EnterCode({ email, onDone, onBack, onSendAgain }: EnterCodeProps) {
    const [code, setCode] = useState("");
    const [error, setError] = useState<string>();
    const isChecking = code.length === CODE_LENGTH && !error;

    const finishCheck = useEffectEvent(() => {
        if (code === WRONG_CODE) {
            setError("That is not the code we sent. Look at the newest email.");
        } else {
            onDone();
        }
    });

    // Stands in for a server
    useEffect(() => {
        if (!isChecking) {
            return;
        }

        const timer = setTimeout(finishCheck, CHECKING_MS);
        return () => clearTimeout(timer);
    }, [isChecking]);

    function change(text: string) {
        setCode(text.replace(/\D/g, "").slice(0, CODE_LENGTH));
        setError(undefined);
    }

    return (
        <FocusScreen
            title="Check your email"
            note={`We sent ${CODE_LENGTH} digits to ${email || "your email"}.`}
            footer={
                <>
                    <Button onClick={onBack}>Back</Button>
                    {isChecking ? (
                        <WorkingText>Checking…</WorkingText>
                    ) : (
                        <Button variant="outlined" onClick={onSendAgain}>
                            Send a new code
                        </Button>
                    )}
                </>
            }
        >
            <TextField
                className="code"
                label="Code"
                inputMode="numeric"
                autoComplete="one-time-code"
                autoFocus
                readOnly={isChecking}
                value={code}
                error={error}
                onChange={change}
            />
        </FocusScreen>
    );
}

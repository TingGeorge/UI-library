import { useState } from "react";
import { Icon } from "../../showcase/icons";
import { usePlace } from "../../showcase/usePlace";
import { FocusShell, Toast, ToastRegion } from "../../src";
import { Home } from "./Home";
import { LAST_STEP, type Profile, Setup } from "./Setup";
import { EnterCode, SignIn, Welcome } from "./SignIn";

const NEW_PROFILE: Profile = {
    name: "",
    needs: ["Notes", "Calendar"],
    connected: [],
};

type StartAppProps = {
    /** "top" keeps every step quiet, "side" shows more of the colours. */
    mistPlace: "top" | "side";
};

export function StartApp({ mistPlace }: StartAppProps) {
    const [isNew, setIsNew] = useState(true);
    const [email, setEmail] = useState("");
    const [profile, setProfile] = useState(NEW_PROFILE);
    const [message, setMessage] = useState<string>();
    const place = usePlace();
    const step = Number(place.match(/^setup-(\d)$/)?.[1]);

    function goTo(next: string) {
        location.hash = next;
    }

    function openSignIn(forNew: boolean) {
        setIsNew(forNew);
        goTo("sign-in");
    }

    function enter() {
        goTo(isNew ? "setup-1" : "home");
    }

    if (place === "home") {
        return (
            <Home
                profile={profile}
                onStartOver={() => {
                    setProfile(NEW_PROFILE);
                    goTo("");
                }}
            />
        );
    }

    return (
        <FocusShell
            mist="powder"
            mistPlace={mistPlace}
            isLarge={place === ""}
            icon={<Icon name="map" />}
            windowControls={
                <div className="lights" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                </div>
            }
        >
            {place === "" && <Welcome onStart={() => openSignIn(true)} onSignIn={() => openSignIn(false)} />}
            {place === "sign-in" && (
                <SignIn
                    key={String(isNew)}
                    isNew={isNew}
                    email={email}
                    onEmailChange={setEmail}
                    onContinue={(way) => (way === "email" ? goTo("code") : enter())}
                    onSwitch={() => setIsNew(!isNew)}
                />
            )}
            {place === "code" && (
                <EnterCode
                    email={email}
                    onDone={enter}
                    onBack={() => goTo("sign-in")}
                    onSendAgain={() => setMessage("Sent a new code")}
                />
            )}
            {step >= 1 && step <= LAST_STEP && (
                <Setup
                    key={step}
                    step={step}
                    profile={profile}
                    onChange={(changes) => setProfile((current) => ({ ...current, ...changes }))}
                    onNext={() => goTo(step === LAST_STEP ? "home" : `setup-${step + 1}`)}
                    onBack={() => goTo(step === 1 ? "sign-in" : `setup-${step - 1}`)}
                />
            )}

            <ToastRegion>
                {message && <Toast key={message} message={message} onClose={() => setMessage(undefined)} />}
            </ToastRegion>
        </FocusShell>
    );
}

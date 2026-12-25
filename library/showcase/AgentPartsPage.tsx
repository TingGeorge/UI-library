import { useState } from "react";
import { createDemoVoice } from "../examples/agent/demo-voice";
import coast from "../examples/files/images/coast.jpg";
import { AskCard, Button, ChoiceList, Composer, Steps } from "../src";
import { Icon } from "./icons";
import { Example } from "./pages";

const PHOTO = { id: "photo", name: "East coast sunset.jpg", image: coast };

export function AgentPartsPage() {
    const [answer, setAnswer] = useState<string>();
    const [text, setText] = useState("");
    const [files, setFiles] = useState([PHOTO]);
    const [sent, setSent] = useState<string>();
    const [isListening, setIsListening] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [demoVoice] = useState(createDemoVoice);

    function send() {
        setSent(text.trim() || "1 file");
        setText("");
        setFiles([]);
    }

    return (
        <>
            <Example
                title="Steps"
                note="The whole plan shows from the start. Finished steps fold away, and one click opens them again."
            >
                <Steps
                    steps={[
                        { title: "Read the photos", status: "done", lines: ["Read 48 photos", "Found 6 good ones"] },
                        {
                            title: "Write the journal",
                            status: isPaused ? "paused" : "working",
                            lines: ["Wrote the opening", "Writing the sunset part"],
                        },
                        { title: "Send it to your friends", status: "next" },
                    ]}
                />
            </Example>
            <Example
                title="A decision for you"
                note="The app fills in the content and the buttons. It can also hold a list of answers."
            >
                <div className="cards">
                    <AskCard
                        title="Send this email?"
                        actions={
                            <>
                                <Button variant="outlined" onClick={() => setAnswer("Not sent")}>
                                    Don't send
                                </Button>
                                <Button variant="primary" onClick={() => setAnswer("Sent")}>
                                    Send
                                </Button>
                            </>
                        }
                    >
                        <dl>
                            <dt>To</dt>
                            <dd>Jay, Fiona, Mina</dd>
                            <dt>Subject</dt>
                            <dd>Last weekend's hike</dd>
                        </dl>
                    </AskCard>
                    <AskCard title="How much do you want for it?">
                        <ChoiceList
                            options={[
                                { label: "NT$ 380", note: "Sells faster" },
                                { label: "NT$ 520", note: "The average nearby" },
                            ]}
                            value={answer}
                            onChange={setAnswer}
                        />
                    </AskCard>
                    {answer && <p role="status">Your answer: {answer}</p>}
                </div>
            </Example>
            <Example
                title="Message box"
                note="Type, add files or speak. While work is running and the box is empty, Send turns into Pause."
            >
                <div className="cards">
                    <Composer
                        value={text}
                        onChange={setText}
                        placeholder="Add a detail any time…"
                        onSend={send}
                        files={files}
                        onRemoveFile={() => setFiles([])}
                        addItems={[
                            {
                                label: "Add the photo",
                                icon: <Icon name="image" />,
                                onClick: () => setFiles([PHOTO]),
                            },
                        ]}
                        isListening={isListening}
                        onListeningChange={setIsListening}
                        demoVoice={demoVoice}
                        work={isPaused ? "paused" : "working"}
                        onWorkChange={(work) => setIsPaused(work === "paused")}
                    />
                    {sent && <p role="status">Sent: {sent}</p>}
                </div>
            </Example>
        </>
    );
}

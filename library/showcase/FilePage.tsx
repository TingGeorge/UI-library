import { useState } from "react";
import coast from "../examples/files/images/coast.jpg";
import home from "../examples/files/images/home.jpg";
import { Button, FileCard, FilePreview, SidePanel, useMediaQuery } from "../src";
import { Icon } from "./icons";
import { Example } from "./pages";

const FILES = [
    { id: "sunset", name: "East coast sunset.jpg", image: coast },
    { id: "home", name: "Homepage design.png", image: home },
    { id: "route", name: "east-coast.gpx", icon: <Icon name="file" />, note: "File" },
];

export function FilePage() {
    const [files, setFiles] = useState(FILES);
    const [previewedId, setPreviewedId] = useState<string>();
    const isNarrow = useMediaQuery("(max-width: 760px)");
    const [isPanelOpen, setIsPanelOpen] = useState(!isNarrow);

    return (
        <>
            <Example
                title="File cards and quick preview"
                note="Click a card for a quick look, then move on with the arrow keys."
            >
                {files.map((file) => (
                    <FileCard
                        key={file.id}
                        name={file.name}
                        image={file.image}
                        icon={file.icon}
                        onOpen={() => setPreviewedId(file.id)}
                        onRemove={() => setFiles(files.filter(({ id }) => id !== file.id))}
                    />
                ))}
                {files.length < FILES.length && (
                    <Button variant="outlined" onClick={() => setFiles(FILES)}>
                        Bring back
                    </Button>
                )}
            </Example>
            <Example
                title="Result card and side panel"
                note="The panel sits beside the page. In a narrow window it covers the page."
            >
                <div className="panel-demo">
                    <div>
                        <FileCard
                            name="Weekly plan"
                            icon={<Icon name="file" />}
                            color="#5992db"
                            note="Document"
                            isOpen={isPanelOpen}
                            onOpen={() => setIsPanelOpen(!isPanelOpen)}
                        />
                    </div>
                    <SidePanel
                        title="Weekly plan"
                        note="Document"
                        isOpen={isPanelOpen}
                        onClose={() => setIsPanelOpen(false)}
                        isOverlay={isNarrow}
                    >
                        <p>Finish the homepage first, then the file page.</p>
                        <p>Friday afternoon is free for anything that takes longer.</p>
                    </SidePanel>
                </div>
            </Example>
            <FilePreview files={files} openId={previewedId} onOpenIdChange={setPreviewedId} />
        </>
    );
}

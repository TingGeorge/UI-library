import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { NotesPage } from "./NotesPage";
import "./notes.css";

const root = document.querySelector("#root");
if (!root) {
    throw new Error("notes.html has no #root element");
}

createRoot(root).render(
    <StrictMode>
        <NotesPage />
    </StrictMode>,
);

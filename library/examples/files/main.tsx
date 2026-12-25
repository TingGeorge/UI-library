import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { FilesPage } from "./FilesPage";
import "./files.css";

const root = document.querySelector("#root");
if (!root) {
    throw new Error("files.html has no #root element");
}

createRoot(root).render(
    <StrictMode>
        <FilesPage />
    </StrictMode>,
);

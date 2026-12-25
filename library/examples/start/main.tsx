import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { StartApp } from "./StartApp";
import "./start.css";

const root = document.querySelector("#root");
if (!root) {
    throw new Error("start.html has no #root element");
}

createRoot(root).render(
    <StrictMode>
        <StartApp mistPlace="top" />
    </StrictMode>,
);

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HikesApp } from "./HikesApp";
import "./hikes.css";

const root = document.querySelector("#root");
if (!root) {
    throw new Error("hikes.html has no #root element");
}

createRoot(root).render(
    <StrictMode>
        <HikesApp />
    </StrictMode>,
);

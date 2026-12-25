import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Showcase } from "./Showcase";
import "./showcase.css";

const root = document.querySelector("#root");
if (!root) {
    throw new Error("index.html has no #root element");
}

createRoot(root).render(
    <StrictMode>
        <Showcase />
    </StrictMode>,
);

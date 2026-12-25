import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { AgentPage } from "./AgentPage";
import "./agent.css";

const root = document.querySelector("#root");
if (!root) {
    throw new Error("agent.html has no #root element");
}

createRoot(root).render(
    <StrictMode>
        <AgentPage />
    </StrictMode>,
);

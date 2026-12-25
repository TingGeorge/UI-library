import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { TasksPage } from "./TasksPage";
import "./tasks.css";

const root = document.querySelector("#root");
if (!root) {
    throw new Error("tasks.html has no #root element");
}

createRoot(root).render(
    <StrictMode>
        <TasksPage />
    </StrictMode>,
);

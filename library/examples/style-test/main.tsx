import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../../src";
import { mirrorLakeRun } from "./run";
import { RunPage } from "./RunPage";
import "./style-test.css";

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <RunPage run={mirrorLakeRun} />
    </StrictMode>,
);

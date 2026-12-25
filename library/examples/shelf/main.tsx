import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ShelfPage } from "./ShelfPage";
import "./shelf.css";

const root = document.querySelector("#root");
if (!root) {
    throw new Error("shelf.html has no #root element");
}

createRoot(root).render(
    <StrictMode>
        <ShelfPage />
    </StrictMode>,
);

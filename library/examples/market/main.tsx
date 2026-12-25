import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { MarketApp } from "./MarketApp";
import "./market.css";

const root = document.querySelector("#root");
if (!root) {
    throw new Error("market.html has no #root element");
}

createRoot(root).render(
    <StrictMode>
        <MarketApp filterPlace="side" />
    </StrictMode>,
);

import { defineConfig } from "vite";

/** Builds what other projects install. `vite.config.ts` is for the showcase and the trial apps. */
export default defineConfig({
    esbuild: { jsx: "automatic" },
    build: {
        lib: {
            entry: "src/index.ts",
            formats: ["es"],
            fileName: "index",
            cssFileName: "index",
        },

        // The app that installs it decides which browsers it supports
        target: "esnext",
        minify: false,

        rollupOptions: {
            external: ["react", "react/jsx-runtime", "react-dom"],

            // The styles come along with the components, so an app cannot forget them
            output: { banner: 'import "./index.css";' },
        },
    },
});

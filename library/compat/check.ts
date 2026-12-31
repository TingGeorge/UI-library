// Run with: bun run compat
// Compares src with the version on main, or with another one: bun run compat <commit>
import { join } from "node:path";
import { $ } from "bun";
import { findBreaks, findRemovedVariables } from "./compare";

type Package = {
    version: string;
    exports: Record<string, unknown>;
    peerDependencies: Record<string, string>;
};

const LIBRARY = join(import.meta.dir, "..");

// Inside the library, so that the old files find React. Git ignores dist
const OLD = join(LIBRARY, "dist/compat");

$.cwd(LIBRARY);

// Offline, the main that was fetched last is good enough
await $`git fetch --quiet origin main:refs/remotes/origin/main`.quiet().nothrow();
const base = Bun.argv[2] ?? (await $`git merge-base origin/main HEAD`.text()).trim();
await $`rm -rf ${OLD} && mkdir -p ${OLD}`;
await $`git archive ${base} src package.json | tar -x -C ${OLD}`;

const oldPackage: Package = await Bun.file(join(OLD, "package.json")).json();
const newPackage: Package = await Bun.file(join(LIBRARY, "package.json")).json();

const breaks = [
    ...findPackageBreaks(),
    ...findRemovedVariables(
        await Bun.file(join(OLD, "src/tokens.css")).text(),
        await Bun.file(join(LIBRARY, "src/tokens.css")).text(),
    ),
    ...findBreaks({ oldSource: join(OLD, "src"), newSource: join(LIBRARY, "src") }),
];
await $`rm -rf ${OLD}`;

if (breaks.length === 0) {
    console.log(`Apps written for ${oldPackage.version} still work with these types and variables`);
    process.exit(0);
}

console.error(`These changes break apps written for ${oldPackage.version}:\n`);
console.error(breaks.map((text) => `- ${text.replaceAll("\n", "\n  ")}`).join("\n"));

if (nameLine(oldPackage.version) !== nameLine(newPackage.version)) {
    console.error(`\nAllowed, because ${newPackage.version} says that apps have to change something`);
    process.exit(0);
}
console.error("\nKeep the old way working next to the new one. See “Keep old apps working” in AGENTS.md");
process.exit(1);

function findPackageBreaks(): string[] {
    const removedEntries = Object.keys(oldPackage.exports)
        .filter((entry) => !(entry in newPackage.exports))
        .map((entry) => `The entry "${entry}" of the package is gone`);

    // An app that has the old range installed must not need another version
    const changedPeers = Object.entries(newPackage.peerDependencies)
        .filter(([name, range]) => !range.split(" || ").includes(oldPackage.peerDependencies[name]))
        .map(([name, range]) => `${name} has to be ${range}, before ${oldPackage.peerDependencies[name]}`);

    return [...removedEntries, ...changedPeers];
}

/** Versions in one line fit each other: all of 0.1, and later all of 1. */
function nameLine(version: string): string {
    const [major, minor] = version.split(".");
    return major === "0" ? `0.${minor}` : major;
}

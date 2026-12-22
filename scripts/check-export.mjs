import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = join(process.cwd(), "out");
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const required = [
  "index.html",
  "explore/index.html",
  "compare/index.html",
  "simulations/index.html",
  "methodology/index.html",
  "data/TechTrajectory.json",
];

if (!existsSync(join(root, "index.html"))) {
  console.error("Missing out/index.html. Run npm run build first.");
  process.exit(1);
}

const missing = required.filter((file) => !existsSync(join(root, file)));
if (missing.length) {
  console.error(`Static export is missing:\n${missing.map((file) => `- ${file}`).join("\n")}`);
  process.exit(1);
}

const home = readFileSync(join(root, "index.html"), "utf8");
if (!home.includes("TechTrajectory")) {
  console.error("Home export does not contain the TechTrajectory wordmark.");
  process.exit(1);
}

if (basePath && !home.includes(`${basePath}/`)) {
  console.error(`Home export is missing the Pages base path ${basePath}.`);
  process.exit(1);
}

const json = JSON.parse(readFileSync(join(root, "data/TechTrajectory.json"), "utf8"));
if (json.coverage?.series !== 34 || json.coverage?.models !== 899) {
  console.error("Exported JSON coverage does not match the pinned dataset.");
  process.exit(1);
}

console.log(`Static export looks complete${basePath ? ` for ${basePath}` : ""}.`);

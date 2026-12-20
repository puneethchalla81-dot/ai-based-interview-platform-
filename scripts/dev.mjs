import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const vitePath = resolve(root, "node_modules/vite/bin/vite.js");
const children = [
  spawn(process.execPath, [vitePath, "frontend", "--config", "frontend/vite.config.ts"], {
    cwd: root,
    stdio: "inherit",
  }),
  spawn(process.execPath, ["backend/server.mjs"], {
    cwd: root,
    stdio: "inherit",
  }),
];

let stopping = false;
function stop(exitCode = 0) {
  if (stopping) return;
  stopping = true;
  process.exitCode = exitCode;
  for (const child of children) {
    if (child.exitCode === null) child.kill();
  }
}

for (const child of children) {
  child.on("error", (error) => {
    console.error("Could not start a development service:", error);
    stop(1);
  });
  child.on("exit", (code) => stop(code ?? 1));
}

process.on("SIGINT", () => stop(0));
process.on("SIGTERM", () => stop(0));

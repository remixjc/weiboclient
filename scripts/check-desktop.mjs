import { spawnSync } from "node:child_process";

const checks = [
  { name: "Node.js", command: "node", args: ["--version"], hint: "Install Node.js 20 or newer." },
  { name: "pnpm", command: "pnpm", args: ["--version"], hint: "Install pnpm 11 or use corepack." },
  { name: "cargo", command: "cargo", args: ["--version"], hint: "Install Rust from https://rustup.rs/." },
  { name: "rustc", command: "rustc", args: ["--version"], hint: "Install Rust from https://rustup.rs/." },
];

let hasError = false;

for (const check of checks) {
  const result = spawnSync(check.command, check.args, { encoding: "utf8" });
  if (result.error || result.status !== 0) {
    hasError = true;
    console.error(`✗ ${check.name} not found. ${check.hint}`);
    continue;
  }

  console.log(`✓ ${check.name} ${result.stdout.trim()}`);
}

if (process.platform === "darwin") {
  const result = spawnSync("xcode-select", ["-p"], { encoding: "utf8" });
  if (result.error || result.status !== 0) {
    hasError = true;
    console.error("✗ Xcode Command Line Tools not found. Run: xcode-select --install");
  } else {
    console.log(`✓ Xcode Command Line Tools ${result.stdout.trim()}`);
  }
}

if (hasError) {
  process.exit(1);
}

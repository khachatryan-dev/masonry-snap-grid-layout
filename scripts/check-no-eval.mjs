import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

/**
 * Socket flags dynamic code execution as a medium-severity supply-chain risk.
 * This package does not use it; enforce that fact for every shipped JS/TS file.
 */
const ROOTS = ["src", "dist"];
const EXTENSIONS = new Set([".js", ".mjs", ".cjs", ".ts", ".tsx", ".vue"]);
const DYNAMIC_EXECUTION =
  /\beval\s*\(|\bFunction\s*\(|\bexecScript\s*\(|\b(?:setTimeout|setInterval)\s*\(\s*["'`]/g;

async function* walk(dir) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch (error) {
    if (error.code === "ENOENT") return;
    throw error;
  }

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      yield* walk(fullPath);
    } else if (EXTENSIONS.has(path.extname(entry.name))) {
      yield fullPath;
    }
  }
}

const hits = [];

for (const root of ROOTS) {
  for await (const file of walk(path.join(process.cwd(), root))) {
    const source = await readFile(file, "utf8");
    for (const match of source.matchAll(DYNAMIC_EXECUTION)) {
      const before = source.slice(0, match.index);
      const line = before.split("\n").length;
      hits.push(`${path.relative(process.cwd(), file)}:${line}`);
    }
  }
}

if (hits.length > 0) {
  console.error("Dynamic code execution found in shipped files:");
  for (const hit of hits) console.error(`  ${hit}`);
  process.exit(1);
}

console.log("✓ no dynamic code execution in shipped source or build output");

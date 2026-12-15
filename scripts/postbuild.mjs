/**
 * Post-build script:
 * 1. copies the CSS stylesheet to dist/style.css;
 * 2. adds the generated Vue SFC declaration that `tsc` cannot emit;
 * 3. rewrites relative type imports to Node16/ESM-compatible `.js` specifiers.
 *
 * Run automatically after the TypeScript builds via the "build" npm script.
 */
import { existsSync, readdirSync, statSync } from "fs";
import { copyFile, mkdir, readFile, rm, writeFile } from "fs/promises";
import { fileURLToPath } from "url";
import { dirname, join, resolve } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const dist = join(root, "dist");
const vueTypes = join(dist, ".vue-types");

await mkdir(dist, { recursive: true });
await copyFile(
  join(root, "src", "styles", "style.css"),
  join(dist, "style.css"),
);
console.log("✓ Copied src/styles/style.css → dist/style.css");

// `tsc` cannot emit declarations for a .vue SFC; vue-tsc does, into a temp dir.
await copyFile(
  join(vueTypes, "vue", "MasonrySnapGrid.vue.d.ts"),
  join(dist, "vue", "MasonrySnapGrid.vue.d.ts"),
);
await rm(vueTypes, { recursive: true, force: true });
console.log("✓ Added dist/vue/MasonrySnapGrid.vue.d.ts");

const RELATIVE_IMPORT =
  /(\bfrom\s+|\bimport\s*\(\s*|\bexport\s+\*\s+from\s+)(["'])(\.[^"']+)\2/g;

function isDirectory(path) {
  return existsSync(path) && statSync(path).isDirectory();
}

function esmSpecifier(specifier, fromFile) {
  if (specifier.endsWith(".js")) return specifier;
  if (specifier.endsWith(".vue")) return `${specifier}.js`;

  const absolute = resolve(dirname(fromFile), specifier);
  return isDirectory(absolute) ? `${specifier}/index.js` : `${specifier}.js`;
}

let rewritten = 0;

async function fixDeclarations(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      await fixDeclarations(fullPath);
      continue;
    }
    if (!entry.name.endsWith(".d.ts")) continue;

    const source = await readFile(fullPath, "utf8");
    const updated = source.replace(
      RELATIVE_IMPORT,
      (full, prefix, quote, specifier) =>
        `${prefix}${quote}${esmSpecifier(specifier, fullPath)}${quote}`,
    );
    if (updated !== source) {
      await writeFile(fullPath, updated);
      rewritten++;
    }
  }
}

await fixDeclarations(dist);
console.log(`✓ Made ${rewritten} declaration files ESM-resolvable`);

/**
 * Generates the machine-readable docs that let AI tools find and correctly use
 * this package: llms.txt, llms-full.txt, docs/ai/SKILL.md and
 * docs/ai/catalog.json.
 *
 * Everything is derived from one in-file catalog plus the existing hand-written
 * docs, so the version, defaults and adapter support matrix cannot drift.
 * `npm run check:ai-docs` runs this in comparison mode and fails CI when the
 * committed output is stale.
 */
import { mkdir, readFile, writeFile } from "fs/promises";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import * as prettier from "prettier";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const checkOnly = process.argv.includes("--check");

const pkg = JSON.parse(await readFile(join(root, "package.json"), "utf8"));
const version = pkg.version;
const repo = "https://github.com/khachatryan-dev/masonry-snap-grid-layout";
const raw = `${repo}/blob/main`;
const docsUrl = (file) => `${raw}/${file}`;

const catalog = {
  name: pkg.name,
  version,
  description: pkg.description,
  license: pkg.license,
  homepage: pkg.homepage,
  repository: pkg.repository.url,
  install: {
    command: "npm install masonry-snap-grid-layout",
    stylesheet: 'import "masonry-snap-grid-layout/style.css";',
    peerDependencies:
      "Optional: install only react, vue or @angular/core that you use.",
  },
  exports: {
    vanilla: "masonry-snap-grid-layout",
    react: "masonry-snap-grid-layout/react",
    vue: "masonry-snap-grid-layout/vue",
    angular: "masonry-snap-grid-layout/angular",
    css: "masonry-snap-grid-layout/style.css",
  },
  adapters: [
    {
      id: "vanilla",
      entry: "masonry-snap-grid-layout",
      framework: "none",
      virtualization: false,
      note: "Imperative class with updateItems(), setOptions(), refresh(), destroy().",
    },
    {
      id: "react",
      entry: "masonry-snap-grid-layout/react",
      framework: "React >=18",
      virtualization: true,
      note: "renderItem returns ReactNode; scrollContainer accepts a ref.",
    },
    {
      id: "vue",
      entry: "masonry-snap-grid-layout/vue",
      framework: "Vue >=3",
      virtualization: true,
      note: "Typed default slot; @layout event; refresh() via template ref.",
    },
    {
      id: "angular",
      entry: "masonry-snap-grid-layout/angular",
      framework: "Angular >=17",
      virtualization: false,
      note: "Standalone component; renderItem returns an HTMLElement; wraps the vanilla engine.",
    },
  ],
  constraints: [
    "Import the stylesheet once in every framework.",
    "Pass getItemKey when items can be reordered, filtered or prepended; index keys reuse the wrong node and cached height.",
    "Set layoutMode to 'js' when animations or virtualization matter: native CSS masonry is experimental and cannot animate or virtualize.",
    "Virtualization exists in React and Vue only.",
    "estimatedItemHeight avoids the initial full mount for very large lists.",
    "SSR renders items in a plain CSS grid, then hydration applies masonry positions once; set animate={false} to make that handoff instant.",
    "Images need no imagesLoaded helper: per-item observers and image load/error listeners trigger relayout automatically.",
  ],
  options: [
    {
      name: "items",
      type: "T[]",
      required: true,
      default: null,
      description: "Data items to render.",
    },
    {
      name: "renderItem",
      type: "(item: T, index: number) => HTMLElement | ReactNode",
      required: true,
      default: null,
      description:
        "Returns the element for each item; React uses JSX and Vue uses a slot instead.",
    },
    {
      name: "layoutMode",
      type: "'auto' | 'js'",
      default: "auto",
      description:
        "Native CSS masonry when supported, otherwise the JS engine.",
    },
    {
      name: "gutter",
      type: "number",
      default: 16,
      description: "Gap between items in pixels.",
    },
    {
      name: "minColWidth",
      type: "number",
      default: 250,
      description: "Minimum column width in pixels; derives the column count.",
    },
    {
      name: "columns",
      type: "number | Record<number, number>",
      default: null,
      description:
        "Fixed count or mobile-first map of minimum container width to columns; overrides minColWidth.",
    },
    {
      name: "animate",
      type: "boolean",
      default: true,
      description: "Smooth transform transitions in JS mode.",
    },
    {
      name: "transitionDuration",
      type: "number",
      default: 400,
      description: "Transition length in milliseconds, JS mode only.",
    },
    {
      name: "observeItemResize",
      type: "boolean",
      default: true,
      description: "Relayout when an item's own size changes.",
    },
    {
      name: "watchImages",
      type: "boolean",
      default: true,
      description: "Listen for load/error on images inside items.",
    },
    {
      name: "estimatedItemHeight",
      type: "number",
      default: null,
      description:
        "Height assumed before measurement; enables clipped first render for large lists.",
    },
    {
      name: "getItemKey",
      type: "(item: T, index: number) => string | number",
      default: "index",
      description: "Stable item identity across reorders and appends.",
    },
    {
      name: "onLayout",
      type: "(info: LayoutInfo) => void",
      default: null,
      description:
        "Called after each layout pass with columnCount, columnWidth, containerHeight, itemCount and engine.",
    },
    {
      name: "virtualize",
      type: "boolean",
      default: false,
      description:
        "React and Vue only: keep only visible items and overscan in the DOM.",
    },
    {
      name: "overscan",
      type: "number",
      default: 300,
      description:
        "Extra pixels above and below the viewport when virtualizing.",
    },
    {
      name: "scrollContainer",
      type: "HTMLElement | RefObject | Window | () => ...",
      default: "window",
      description:
        "React and Vue only: scrolling viewport to virtualize against.",
    },
  ],
  layoutInfo: {
    columnCount: "number",
    columnWidth: "number",
    containerHeight: "number",
    itemCount: "number",
    engine: "'css' | 'js'",
  },
  docs: {
    index: docsUrl("llms.txt"),
    full: docsUrl("llms-full.txt"),
    skill: docsUrl("docs/ai/SKILL.md"),
    catalog: docsUrl("docs/ai/catalog.json"),
    readme: docsUrl("README.md"),
    architecture: docsUrl("ARCHITECTURE.md"),
    agents: docsUrl("AGENTS.md"),
  },
};

const llms = [
  `# ${catalog.name}`,
  "",
  `> ${catalog.description}`,
  `> Version ${version}. Zero runtime dependencies, TypeScript-first, MIT licensed.`,
  "",
  "## Install",
  "",
  "```bash",
  catalog.install.command,
  "```",
  "",
  "```js",
  catalog.install.stylesheet,
  "```",
  "",
  "React, Vue and Angular are optional peer dependencies. Install only the one you use.",
  "",
  "## Canonical imports",
  "",
  '- Vanilla: `import MasonrySnapGridLayout from "masonry-snap-grid-layout";`',
  '- React: `import MasonrySnapGrid from "masonry-snap-grid-layout/react";`',
  '- Vue: `import MasonrySnapGrid from "masonry-snap-grid-layout/vue";`',
  '- Angular: `import { MasonrySnapGridComponent } from "masonry-snap-grid-layout/angular";`',
  "",
  "## Minimal React example",
  "",
  "```tsx",
  'import MasonrySnapGrid from "masonry-snap-grid-layout/react";',
  'import "masonry-snap-grid-layout/style.css";',
  "",
  "<MasonrySnapGrid",
  "  items={photos}",
  "  columns={{ 0: 1, 640: 2, 1024: 3 }}",
  "  getItemKey={(photo) => photo.id}",
  "  virtualize",
  "  estimatedItemHeight={240}",
  "  renderItem={(photo) => <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} />}",
  "/>",
  "```",
  "",
  "## Rules for generated code",
  "",
  ...catalog.constraints.map((c) => `- ${c}`),
  "",
  "## Full documentation",
  "",
  `- [Integration playbook (Agent Skills)](${catalog.docs.skill})`,
  `- [Machine-readable catalog](${catalog.docs.catalog})`,
  `- [Complete API reference](${catalog.docs.full})`,
  `- [README](${catalog.docs.readme})`,
  `- [Architecture and layer rules](${catalog.docs.architecture})`,
  `- [Repository guide for coding agents](${catalog.docs.agents})`,
  "",
].join("\n");

const skill = [
  "---",
  "name: masonry-snap-grid-layout",
  `description: Build Pinterest-style responsive masonry galleries with Vanilla JS, React, Vue 3 or Angular. Use when asked to create an image gallery, card feed, waterfall layout or virtualized grid, or when debugging masonry overlap, column sizing, image-load reflow or SSR hydration in a project using masonry-snap-grid-layout.`,
  "---",
  "",
  `# Masonry Snap Grid Layout v${version}`,
  "",
  "Use this playbook when generating or reviewing code with this package.",
  "",
  "## 1. Choose the adapter",
  "",
  "| Framework | Import | Notes |",
  "| --------- | ------ | ----- |",
  ...catalog.adapters.map(
    (a) =>
      `| ${a.framework} | \`${a.entry}\` | ${a.note} Virtualization: ${a.virtualization ? "yes" : "no"}. |`,
  ),
  "",
  "## 2. Install once",
  "",
  "```bash",
  catalog.install.command,
  "```",
  "",
  "```js",
  catalog.install.stylesheet,
  "```",
  "",
  "The stylesheet is required in every framework. Framework packages are peers: install only the one in use.",
  "",
  "## 3. Render a grid",
  "",
  "React:",
  "",
  "```tsx",
  'import MasonrySnapGrid from "masonry-snap-grid-layout/react";',
  "",
  "<MasonrySnapGrid",
  "  items={items}",
  "  columns={{ 0: 1, 640: 2, 1024: 3 }}",
  "  gutter={16}",
  "  getItemKey={(item) => item.id}",
  "  renderItem={(item) => <article>{item.title}</article>}",
  "/>",
  "```",
  "",
  "Vue:",
  "",
  "```vue",
  '<MasonrySnapGrid :items="items" :columns="{ 0: 1, 640: 2, 1024: 3 }" :get-item-key="(item) => item.id">',
  '  <template #default="{ item }"><article>{{ item.title }}</article></template>',
  "</MasonrySnapGrid>",
  "```",
  "",
  "Vanilla:",
  "",
  "```js",
  'import MasonrySnapGridLayout from "masonry-snap-grid-layout";',
  "",
  'const grid = new MasonrySnapGridLayout(document.querySelector("#grid"), {',
  "  items,",
  "  getItemKey: (item) => item.id,",
  "  renderItem: (item) => {",
  '    const el = document.createElement("div");',
  "    el.textContent = item.title;",
  "    return el;",
  "  },",
  "});",
  "```",
  "",
  'Angular uses `<masonry-snap-grid [items]="items" [getItemKey]="trackById" [renderItem]="renderCard" />` with a standalone `MasonrySnapGridComponent`; `renderItem` returns an `HTMLElement`.',
  "",
  "## 4. Apply the constraints",
  "",
  ...catalog.constraints.map((c) => `- ${c}`),
  "",
  "Column configuration: use `columns={3}` for a fixed count or `columns={{ 0: 1, 640: 2, 1024: 3 }}` for minimum **container** widths. Unknown heights are handled by per-item observers, so no `imagesLoaded` helper is needed; adding width/height or aspect-ratio to images still avoids the initial reflow.",
  "",
  "For infinite scroll, use `getItemKey`, `virtualize`, `estimatedItemHeight` and `onLayout(({ containerHeight }) => ...)` to append the next page.",
  "",
  "## 5. Debug checklist",
  "",
  "- Overlap or gaps after load: check `observeItemResize` and `watchImages` are not disabled, and that CSS does not force a fixed item height.",
  "- Items jump on reorder: add a stable `getItemKey`.",
  '- No animation or virtualization: native CSS masonry is active; set `layoutMode="js"`.',
  "- Large list mounts every item: add `estimatedItemHeight`.",
  "- SSR hydration shift is expected once; set `animate={false}` if it must be instant.",
  "- Angular has no virtualization; recommend React or Vue if that is required.",
  "",
  "## 6. Verify",
  "",
  "```bash",
  "npm run verify",
  "```",
  "",
  `Catalog version: ${version}. Full reference: ${catalog.docs.full}`,
  "",
].join("\n");

// SKILL.md is checked by `prettier --check .`, so generate its final formatted
// form rather than making the freshness check depend on a manual format pass.
const skillPath = join(root, "docs", "ai", "SKILL.md");
const formattedSkill = await prettier.format(skill, {
  ...(await prettier.resolveConfig(skillPath)),
  filepath: skillPath,
});

const readme = await readFile(join(root, "README.md"), "utf8");
const architecture = await readFile(join(root, "ARCHITECTURE.md"), "utf8");
const agents = await readFile(join(root, "AGENTS.md"), "utf8");

const full = [
  `# Complete documentation for ${catalog.name} v${version}`,
  "",
  "> Generated by `npm run docs:ai`. Do not edit by hand; edit the source docs and regenerate.",
  "",
  "## README.md",
  "",
  readme.trim(),
  "",
  "## ARCHITECTURE.md",
  "",
  architecture.trim(),
  "",
  "## AGENTS.md",
  "",
  agents.trim(),
  "",
  "## docs/ai/SKILL.md",
  "",
  formattedSkill.trim(),
  "",
  "## docs/ai/catalog.json",
  "",
  "```json",
  JSON.stringify(catalog, null, 2),
  "```",
  "",
].join("\n");

const outputs = new Map([
  [join(root, "llms.txt"), llms],
  [join(root, "llms-full.txt"), full],
  [skillPath, formattedSkill],
  [
    join(root, "docs", "ai", "catalog.json"),
    `${JSON.stringify(catalog, null, 2)}\n`,
  ],
]);

let failed = false;
for (const [path, content] of outputs) {
  const label = path.slice(root.length + 1).replace(/\\/g, "/");
  if (checkOnly) {
    let current = "";
    try {
      current = await readFile(path, "utf8");
    } catch {
      current = "<missing>";
    }
    if (current === content) console.log(`  ✓ ${label} is current`);
    else {
      console.error(`  ✗ ${label} is stale — run npm run docs:ai`);
      failed = true;
    }
  } else {
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, content);
    console.log(`  ✓ wrote ${label}`);
  }
}

if (failed) process.exitCode = 1;

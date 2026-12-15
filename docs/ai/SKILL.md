---
name: masonry-snap-grid-layout
description: Build Pinterest-style responsive masonry galleries with Vanilla JS, React, Vue 3 or Angular. Use when asked to create an image gallery, card feed, waterfall layout or virtualized grid, or when debugging masonry overlap, column sizing, image-load reflow or SSR hydration in a project using masonry-snap-grid-layout.
---

# Masonry Snap Grid Layout v1.4.0

Use this playbook when generating or reviewing code with this package.

## 1. Choose the adapter

| Framework    | Import                             | Notes                                                                                                  |
| ------------ | ---------------------------------- | ------------------------------------------------------------------------------------------------------ |
| none         | `masonry-snap-grid-layout`         | Imperative class with updateItems(), setOptions(), refresh(), destroy(). Virtualization: no.           |
| React >=18   | `masonry-snap-grid-layout/react`   | renderItem returns ReactNode; scrollContainer accepts a ref. Virtualization: yes.                      |
| Vue >=3      | `masonry-snap-grid-layout/vue`     | Typed default slot; @layout event; refresh() via template ref. Virtualization: yes.                    |
| Angular >=17 | `masonry-snap-grid-layout/angular` | Standalone component; renderItem returns an HTMLElement; wraps the vanilla engine. Virtualization: no. |

## 2. Install once

```bash
npm install masonry-snap-grid-layout
```

```js
import "masonry-snap-grid-layout/style.css";
```

The stylesheet is required in every framework. Framework packages are peers: install only the one in use.

## 3. Render a grid

React:

```tsx
import MasonrySnapGrid from "masonry-snap-grid-layout/react";

<MasonrySnapGrid
  items={items}
  columns={{ 0: 1, 640: 2, 1024: 3 }}
  gutter={16}
  getItemKey={(item) => item.id}
  renderItem={(item) => <article>{item.title}</article>}
/>;
```

Vue:

```vue
<MasonrySnapGrid
  :items="items"
  :columns="{ 0: 1, 640: 2, 1024: 3 }"
  :get-item-key="(item) => item.id"
>
  <template #default="{ item }"><article>{{ item.title }}</article></template>
</MasonrySnapGrid>
```

Vanilla:

```js
import MasonrySnapGridLayout from "masonry-snap-grid-layout";

const grid = new MasonrySnapGridLayout(document.querySelector("#grid"), {
  items,
  getItemKey: (item) => item.id,
  renderItem: (item) => {
    const el = document.createElement("div");
    el.textContent = item.title;
    return el;
  },
});
```

Angular uses `<masonry-snap-grid [items]="items" [getItemKey]="trackById" [renderItem]="renderCard" />` with a standalone `MasonrySnapGridComponent`; `renderItem` returns an `HTMLElement`.

## 4. Apply the constraints

- Import the stylesheet once in every framework.
- Pass getItemKey when items can be reordered, filtered or prepended; index keys reuse the wrong node and cached height.
- Set layoutMode to 'js' when animations or virtualization matter: native CSS masonry is experimental and cannot animate or virtualize.
- Virtualization exists in React and Vue only.
- estimatedItemHeight avoids the initial full mount for very large lists.
- SSR renders items in a plain CSS grid, then hydration applies masonry positions once; set animate={false} to make that handoff instant.
- Images need no imagesLoaded helper: per-item observers and image load/error listeners trigger relayout automatically.

Column configuration: use `columns={3}` for a fixed count or `columns={{ 0: 1, 640: 2, 1024: 3 }}` for minimum **container** widths. Unknown heights are handled by per-item observers, so no `imagesLoaded` helper is needed; adding width/height or aspect-ratio to images still avoids the initial reflow.

For infinite scroll, use `getItemKey`, `virtualize`, `estimatedItemHeight` and `onLayout(({ containerHeight }) => ...)` to append the next page.

## 5. Debug checklist

- Overlap or gaps after load: check `observeItemResize` and `watchImages` are not disabled, and that CSS does not force a fixed item height.
- Items jump on reorder: add a stable `getItemKey`.
- No animation or virtualization: native CSS masonry is active; set `layoutMode="js"`.
- Large list mounts every item: add `estimatedItemHeight`.
- SSR hydration shift is expected once; set `animate={false}` if it must be instant.
- Angular has no virtualization; recommend React or Vue if that is required.

## 6. Verify

```bash
npm run verify
```

Catalog version: 1.4.0. Full reference: https://github.com/khachatryan-dev/masonry-snap-grid-layout/blob/main/llms-full.txt

# LOLOLabs Easyblocks SDK

The React toolkit for building completely customised visual page builders — forked and enhanced by **LOLOLabs** with React 18 & 19 support, zero-copy canvas bridging, instant page switching, Studio UI theme, offscreen paint containment, and an ultra-lightweight standalone iframe canvas runtime.

## Packages

| Package                                          | Description                                                                                                                                                    |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`@lololabs/easyblocks-core`](packages/core)     | Core compiler, `<Easyblocks />` renderer, `renderBox` / `getSectionPaintStyle` helpers, and `IndexedDBBackend`                                                 |
| [`@lololabs/easyblocks-editor`](packages/editor) | Visual Studio editor (`<EasyblocksEditor />`) with container embedding, rAF-coalesced zero-copy bridge, idle autosave, and Studio UI theme                     |
| [`@lololabs/easyblocks-canvas`](packages/canvas) | Standalone lightweight iframe canvas runtime (`<EasyblocksCanvasRuntime />`) with zero dependency on `easyblocks-editor`, `styled-components`, or `final-form` |

## Installation

```bash
pnpm add @lololabs/easyblocks-core @lololabs/easyblocks-editor @lololabs/easyblocks-canvas
```

Peer dependencies support React `^16.8.0 || ^17.0.0-rc.1 || ^18.0.0 || ^19.0.0`.

## Quick Start

### 1. Editor Host (`<EasyblocksEditor />`)

Embed the editor inside a parent container without reloading the canvas iframe when switching pages or resetting documents:

```tsx
import { EasyblocksEditor } from "@lololabs/easyblocks-editor";
import { createIndexedDBBackend } from "@lololabs/easyblocks-core";

const backend = createIndexedDBBackend({ dbName: "my_builder_v1" });

export function BuilderPage({
  documentId,
  documentRevision,
}: {
  documentId: string;
  documentRevision: number;
}) {
  return (
    <div style={{ height: "100vh", width: "100vw" }}>
      <EasyblocksEditor
        config={{
          backend,
          locales: [{ code: "en", label: "English" }],
          components,
        }}
        documentId={documentId}
        documentRevision={documentRevision}
        heightMode="container"
        theme="studio"
        canvasURL="/easyblocks-canvas"
      />
    </div>
  );
}
```

#### Editor Props Added in LOLOLabs SDK

- `heightMode?: "viewport" | "container" | "full"` — sizes the editor to `100vh` (`"viewport"`) or `100%` of its parent container (`"container"` / `"full"`).
- `documentRevision?: number` — triggers an in-place document reload (e.g. on page reset) while keeping the canvas iframe mounted.
- `theme?: "studio" | "classic"` — selects the built-in Studio UI theme (default: `"studio"`) or `"classic"`.
- `window.editorWindowAPI.flushSave?.()` — flushes pending local edits immediately before switching pages without disabling subsequent auto-save ticks.

### 2. Lightweight Canvas Iframe Route (`<EasyblocksCanvasRuntime />`)

Mount `@lololabs/easyblocks-canvas` on your dedicated `canvasURL` route to keep the iframe bundle minimal (no `easyblocks-editor`, `styled-components`, or `final-form`):

```tsx
import { EasyblocksCanvasRuntime } from "@lololabs/easyblocks-canvas";

export default function EasyblocksCanvasPage() {
  return <EasyblocksCanvasRuntime components={myCanvasComponents} />;
}
```

### 3. Rendering `<Box />` ForwardRef Elements & Long Pages

`@lololabs/easyblocks-core` compiles `styles().styled` boxes into pre-created React `<Box />` `ForwardRef` elements rather than component constructors. Use `renderBox`, `resolveTextValue`, and `getSectionPaintStyle` in your block renderers:

```tsx
import {
  renderBox,
  resolveTextValue,
  getSectionPaintStyle,
  type EasyblocksBoxElement,
  type NoCodeComponentProps,
} from "@lololabs/easyblocks-core";

export function SectionRenderer({
  Root,
  Inner,
  content,
  __easyblocks,
}: NoCodeComponentProps & {
  Root: EasyblocksBoxElement;
  Inner: EasyblocksBoxElement;
  content: React.ReactNode;
}) {
  return renderBox(
    Root,
    { as: "section", style: getSectionPaintStyle(__easyblocks, 360) },
    renderBox(Inner, undefined, content)
  );
}
```

For void elements such as `<img>`, omit or pass `undefined` as the third argument to `renderBox(Img, { alt: "..." })`.

## Development

```bash
pnpm install
pnpm run build
pnpm run check
pnpm run test
```

## License

AGPL-3.0-only — see [LICENSE.md](LICENSE.md).

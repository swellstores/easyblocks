# @lololabs/easyblocks-canvas

Lightweight standalone iframe canvas runtime for the **LOLOLabs Easyblocks SDK**. Zero dependency on `@lololabs/easyblocks-editor`, `styled-components`, or `final-form`.

## Install

```bash
pnpm add @lololabs/easyblocks-canvas @lololabs/easyblocks-core
```

## Usage

Mount `<EasyblocksCanvasRuntime />` on the dedicated route pointed to by `<EasyblocksEditor canvasURL="/easyblocks-canvas" />`:

```tsx
import { EasyblocksCanvasRuntime } from "@lololabs/easyblocks-canvas";

export default function EasyblocksCanvasPage() {
  return <EasyblocksCanvasRuntime components={myCanvasComponents} />;
}
```

### Features

- Subscribes to same-origin `window.parent.__easyblocksCanvasBridge` zero-copy updates (with `postMessage` fallback).
- Uses a `CanvasRuntimeStore` (`useSyncExternalStore`) so unrelated blocks do not re-render when selection changes.
- Caches Stitches canvas classes in a `WeakMap`, defers heavy updates via `useDeferredValue`, and throttles frame bounds updates with `requestAnimationFrame`.

## License

AGPL-3.0-only

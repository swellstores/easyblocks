# @lololabs/easyblocks-editor

Visual Studio editor (`<EasyblocksEditor />`) for the **LOLOLabs Easyblocks SDK**, featuring React 18/19 support, container embedding, zero-reload page switching, rAF-coalesced zero-copy canvas bridging, idle autosave, and a built-in Studio UI theme.

## Install

```bash
pnpm add @lololabs/easyblocks-editor @lololabs/easyblocks-core
```

Pair with `@lololabs/easyblocks-canvas` on your `canvasURL` route for a lightweight iframe runtime.

## Usage

```tsx
import { EasyblocksEditor } from "@lololabs/easyblocks-editor";
import { createIndexedDBBackend } from "@lololabs/easyblocks-core";

const backend = createIndexedDBBackend({ dbName: "my_builder_v1" });

export function StudioPage({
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

### LOLOLabs SDK Props & APIs

- `heightMode?: "viewport" | "container" | "full"` — sizes the studio to `100vh` (`"viewport"`) or `100%` of its container (`"container"` / `"full"`).
- `documentRevision?: number` — triggers an in-place document reload without unmounting the canvas iframe.
- `theme?: "studio" | "classic"` — selects the built-in Studio UI theme (default: `"studio"`) or `"classic"`.
- `window.editorWindowAPI.flushSave?.()` — flushes pending edits immediately before switching pages without disabling subsequent auto-save ticks.

## License

AGPL-3.0-only

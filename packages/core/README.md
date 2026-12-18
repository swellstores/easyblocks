# @lololabs/easyblocks-core

Core compiler, `<Easyblocks />` renderer, ForwardRef `<Box />` helpers, and SSR-safe IndexedDB backend adapter for the **LOLOLabs Easyblocks SDK** (React 16.8–19).

## Install

```bash
pnpm add @lololabs/easyblocks-core
```

## Usage

### Rendering Content & Compiled `<Box />` Elements

`@lololabs/easyblocks-core` compiles `styles().styled` boxes into pre-created React `<Box />` `ForwardRef` elements. Use `renderBox`, `resolveTextValue`, and `getSectionPaintStyle` in your block renderers:

```tsx
import {
  Easyblocks,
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

For void elements such as `<img>`, pass `undefined` as the third argument to `renderBox(Img, { alt: "..." })`.

### Generic IndexedDB Backend

```ts
import { createIndexedDBBackend } from "@lololabs/easyblocks-core";

const backend = createIndexedDBBackend({ dbName: "my_builder_v1" });
```

## License

AGPL-3.0-only

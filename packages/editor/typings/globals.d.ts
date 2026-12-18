import type { EasyblocksCanvasBridge } from "@lololabs/easyblocks-core/_internals";
import { EditorWindowAPI } from "../src";

declare global {
  interface Window {
    editorWindowAPI: EditorWindowAPI;
    isShopstoryEditor?: boolean;
    __easyblocksCanvasBridge?: EasyblocksCanvasBridge;
  }
}

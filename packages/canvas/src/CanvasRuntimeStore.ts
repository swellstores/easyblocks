import { createContext, useContext, useSyncExternalStore } from "react";
import type { NoCodeComponentEntry } from "@lololabs/easyblocks-core";
import { parsePath } from "@lololabs/easyblocks-core/_internals";

const RICH_TEXT_PART_REGEXP =
  /\.elements\.[a-z(\-_A-Z)?]+\.\d+(\.elements\.\d+){2,3}(\.\{\d+,\d+\})?$/;

export function isConfigPathRichTextPart(configPath: string): boolean {
  return RICH_TEXT_PART_REGEXP.test(configPath);
}

export interface RuntimeStoreSnapshot {
  focussedField: string[];
  formValues: NoCodeComponentEntry;
  definitions: any;
}

export class CanvasRuntimeStore {
  snapshot: RuntimeStoreSnapshot = {
    focussedField: [],
    formValues: { _id: "", _component: "" },
    definitions: { components: [], actions: [], links: [], textModifiers: [] },
  };
  private listeners = new Set<() => void>();

  update(next: RuntimeStoreSnapshot) {
    this.snapshot = next;
    this.listeners.forEach((listener) => listener());
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
}

export const RuntimeStoreContext = createContext<CanvasRuntimeStore | null>(
  null
);

export interface BlockFocusFlags {
  isActive: boolean;
  isChildComponentActive: boolean;
  isAncestorComponentActive: boolean;
  isSiblingComponentActive: boolean;
  isMultiSelection: boolean;
}

export function computeBlockFocusFlags(
  snapshot: RuntimeStoreSnapshot,
  path: string
): BlockFocusFlags {
  const { focussedField, formValues } = snapshot;
  const pathPrefix = path.split(".").slice(0, -1).join(".");

  let isActive = false;
  let isChildComponentActive = false;
  let isSiblingComponentActive = false;

  for (let i = 0; i < focussedField.length; i++) {
    const raw = focussedField[i];
    const normalized = isConfigPathRichTextPart(raw)
      ? raw.replace(RICH_TEXT_PART_REGEXP, "")
      : raw;
    if (normalized === path) isActive = true;
    if (raw === path || raw.startsWith(path + ".")) {
      isChildComponentActive = true;
    }
    if (
      raw.startsWith(pathPrefix + ".") &&
      raw.slice(pathPrefix.length + 1).indexOf(".") === -1 &&
      /^\d+$/.test(raw.slice(pathPrefix.length + 1))
    ) {
      isSiblingComponentActive = true;
    }
  }

  let parentPath = "";
  try {
    const parsed = parsePath(path, { values: formValues });
    parentPath = parsed.parent?.path ?? "";
  } catch {
    parentPath = "";
  }

  let isAncestorComponentActive = false;
  if (parentPath) {
    for (let i = 0; i < focussedField.length; i++) {
      const f = focussedField[i];
      if (f !== "" && (parentPath === f || parentPath.startsWith(f + "."))) {
        isAncestorComponentActive = true;
        break;
      }
    }
  }

  return {
    isActive,
    isChildComponentActive,
    isAncestorComponentActive,
    isSiblingComponentActive,
    isMultiSelection: focussedField.length > 1,
  };
}

const subscribeNoop = () => () => {};

export function useBlockFocusFlags(path: string): BlockFocusFlags {
  const store = useContext(RuntimeStoreContext);

  const encoded = useSyncExternalStore(
    store ? store.subscribe : subscribeNoop,
    () => {
      if (!store) return "0:0:0:0:0";
      const flags = computeBlockFocusFlags(store.snapshot, path);
      return `${flags.isActive ? 1 : 0}:${
        flags.isChildComponentActive ? 1 : 0
      }:${flags.isAncestorComponentActive ? 1 : 0}:${
        flags.isSiblingComponentActive ? 1 : 0
      }:${flags.isMultiSelection ? 1 : 0}`;
    },
    () => "0:0:0:0:0"
  );

  const parts = encoded.split(":");
  return {
    isActive: parts[0] === "1",
    isChildComponentActive: parts[1] === "1",
    isAncestorComponentActive: parts[2] === "1",
    isSiblingComponentActive: parts[3] === "1",
    isMultiSelection: parts[4] === "1",
  };
}

import { useEffect } from "react";
import type { NoCodeComponentEntry } from "@lololabs/easyblocks-core";
import { duplicateConfig } from "@lololabs/easyblocks-core/_internals";

const GLOBAL_SHORTCUT_KEYS = new Set([
  "Delete",
  "Backspace",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "l",
  "L",
  "Escape",
]);

const DATA_TRANSFER_FORMAT = "text/x-shopstory";

function isTargetInputElement(target: EventTarget | null): boolean {
  if (!target || !(target instanceof HTMLElement)) return false;
  return (
    ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) ||
    (target.tagName === "DIV" && target.getAttribute("role") === "textbox") ||
    target.isContentEditable
  );
}

function isAnyFieldSelected(focusedFields: string[]): boolean {
  return focusedFields.length > 0 && focusedFields[0] !== "";
}

const takeNumbers = (path: string) =>
  path
    .split(".")
    .map((x) => parseInt(x, 10))
    .filter((x) => !Number.isNaN(x));

function preOrderPathComparator(a: string, b: string): number {
  const numsA = takeNumbers(a);
  const numsB = takeNumbers(b);
  const len = Math.min(numsA.length, numsB.length);
  for (let i = 0; i < len; i++) {
    if (numsA[i] !== numsB[i]) return numsA[i] - numsB[i];
  }
  return numsA.length - numsB.length;
}

function dotGet(obj: any, path: string): any {
  if (!path) return obj;
  return path
    .split(".")
    .reduce((acc, part) => (acc == null ? undefined : acc[part]), obj);
}

export function useCanvasKeyboardShortcuts(
  focussedField: string[],
  formValues: NoCodeComponentEntry,
  definitions: any,
  disableShortcuts: boolean
) {
  useEffect(() => {
    if (disableShortcuts) return;

    const handleKeydown = (event: KeyboardEvent) => {
      const isMod = event.metaKey || event.ctrlKey;
      if (isMod && event.key.toLowerCase() === "z") {
        if (isTargetInputElement(event.target)) return;
        event.preventDefault();
        window.parent.postMessage(
          {
            type: event.shiftKey
              ? "@easyblocks-editor/redo"
              : "@easyblocks-editor/undo",
            payload: {},
          },
          "*"
        );
        return;
      }
      if (event.ctrlKey && !event.metaKey && event.key.toLowerCase() === "y") {
        if (isTargetInputElement(event.target)) return;
        event.preventDefault();
        window.parent.postMessage(
          { type: "@easyblocks-editor/redo", payload: {} },
          "*"
        );
        return;
      }
      if (isTargetInputElement(event.target)) return;
      if (
        !GLOBAL_SHORTCUT_KEYS.has(event.key) ||
        !isAnyFieldSelected(focussedField)
      ) {
        return;
      }

      if (event.key === "Delete" || event.key === "Backspace") {
        window.parent.postMessage(
          {
            type: "@easyblocks-editor/remove-items",
            payload: { paths: focussedField },
          },
          "*"
        );
      } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
        window.parent.postMessage(
          {
            type: "@easyblocks-editor/move-items",
            payload: { paths: focussedField, direction: "top" },
          },
          "*"
        );
      } else if (event.key === "ArrowDown" || event.key === "ArrowRight") {
        window.parent.postMessage(
          {
            type: "@easyblocks-editor/move-items",
            payload: { paths: focussedField, direction: "bottom" },
          },
          "*"
        );
      } else if (event.key.toUpperCase() === "L") {
        window.parent.postMessage(
          { type: "@easyblocks-editor/log-selected-items", payload: {} },
          "*"
        );
      } else if (event.key === "Escape") {
        window.parent.postMessage(
          { type: "@easyblocks-editor/focus", payload: { target: [] } },
          "*"
        );
      }
    };

    const canHandleClipboard = (event: ClipboardEvent) => {
      const notInInput =
        !isTargetInputElement(event.target) &&
        !isTargetInputElement(document.activeElement);
      return (
        notInInput &&
        window.self !== window.top &&
        isAnyFieldSelected(focussedField)
      );
    };

    const getConfigs = () =>
      [...focussedField]
        .sort(preOrderPathComparator)
        .map((p) =>
          duplicateConfig(dotGet(formValues, p), { definitions } as any)
        );

    const handleCopy = (event: ClipboardEvent) => {
      if (!canHandleClipboard(event)) return;
      event.preventDefault();
      event.clipboardData?.setData(
        DATA_TRANSFER_FORMAT,
        JSON.stringify(getConfigs())
      );
    };

    const handleCut = (event: ClipboardEvent) => {
      if (!canHandleClipboard(event)) return;
      event.preventDefault();
      event.clipboardData?.setData(
        DATA_TRANSFER_FORMAT,
        JSON.stringify(getConfigs())
      );
      window.parent.postMessage(
        {
          type: "@easyblocks-editor/remove-items",
          payload: { paths: focussedField },
        },
        "*"
      );
    };

    const handlePaste = (event: ClipboardEvent) => {
      if (!canHandleClipboard(event)) return;
      const rawData = event.clipboardData?.getData(DATA_TRANSFER_FORMAT);
      if (!rawData) return;
      try {
        const parsed = JSON.parse(rawData);
        const configs = Array.isArray(parsed) ? parsed : [parsed];
        window.parent.postMessage(
          { type: "@easyblocks-editor/paste-items", payload: { configs } },
          "*"
        );
        event.preventDefault();
      } catch {
        // Ignore invalid clipboard payload
      }
    };

    window.addEventListener("keydown", handleKeydown);
    window.document.addEventListener("copy", handleCopy);
    window.document.addEventListener("cut", handleCut);
    window.document.addEventListener("paste", handlePaste);
    return () => {
      window.removeEventListener("keydown", handleKeydown);
      window.document.removeEventListener("copy", handleCopy);
      window.document.removeEventListener("cut", handleCut);
      window.document.removeEventListener("paste", handlePaste);
    };
  }, [definitions, disableShortcuts, focussedField, formValues]);
}

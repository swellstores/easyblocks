import { useMemo } from "react";
import ReactDOM from "react-dom";
import type { NoCodeComponentEntry } from "@lololabs/easyblocks-core";

import { EditorHistory, HistoryEntry } from "./EditorHistory";

export interface EditorHistoryChange {
  config?: NoCodeComponentEntry;
  focusedField: Array<string>;
  type: "undo" | "redo";
}

interface UseEditorHistoryParameters {
  onChange: (editorHistoryChange: EditorHistoryChange) => void;
}

const batchUpdates =
  ReactDOM.unstable_batchedUpdates ?? ((fn: () => void) => fn());

function useEditorHistory({ onChange }: UseEditorHistoryParameters) {
  const editorHistory = useMemo<EditorHistory>(() => new EditorHistory(), []);

  return useMemo(() => {
    function undo(): void {
      batchUpdates(() => {
        const entry = editorHistory.back();

        if (entry === null) {
          return;
        }

        const { focussedField, ...rest } = entry;
        onChange({
          focusedField: focussedField,
          ...rest,
          type: "undo",
        });
      });
    }

    function redo() {
      batchUpdates(() => {
        const entry = editorHistory.forward();

        if (!entry) {
          return null;
        }

        const { focussedField, ...rest } = entry;

        onChange({
          focusedField: focussedField,
          ...rest,
          type: "redo",
        });
      });
    }

    function push(entry: HistoryEntry) {
      editorHistory.push(entry);
    }

    function reset(entry: HistoryEntry) {
      editorHistory.reset(entry);
    }

    return {
      push,
      reset,
      redo,
      undo,
      editorHistoryInstance: editorHistory,
    };
  }, [editorHistory, onChange]);
}

export { useEditorHistory };

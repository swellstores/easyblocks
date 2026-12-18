import { useEffect, useRef, useCallback } from "react";
import { NoCodeComponentEntry, Document } from "@lololabs/easyblocks-core";
import { deepClone, deepCompare } from "@easyblocks/utils";

import { EditorContextType } from "./EditorContext";
import { getConfigSnapshot } from "./utils/config/getConfigSnapshot";
import { addLocalizedFlag } from "./utils/locales/addLocalizedFlag";
import { removeLocalizedFlag } from "./utils/locales/removeLocalizedFlag";

/**
 * useDataSaver works in a realm of SINGLE CONFIG.
 * @param initialDocument
 * Data saver will use this document as a starting point. It can be `null` if there is no document yet.
 * Data saver will perform first save when any local change is detected.
 */
export function useDataSaver(
  initialDocument: Document | null,
  editorContext: EditorContextType
) {
  const remoteDocument = useRef<Document | null>(initialDocument);
  const lastInitialKeyRef = useRef<string>(
    `${initialDocument?.id ?? ""}:${initialDocument?.version ?? ""}`
  );
  const wasSaveNowCalled = useRef<boolean>(false);

  /**
   * This state variable is going to be used ONLY for comparison with local config in case of missing document.
   */
  const initialConfigInCaseOfMissingDocument =
    useRef<NoCodeComponentEntry | null>(null);

  if (initialConfigInCaseOfMissingDocument.current === null) {
    initialConfigInCaseOfMissingDocument.current = deepClone(
      editorContext.form.values
    );
  }

  const currentInitialKey = `${initialDocument?.id ?? ""}:${
    initialDocument?.version ?? ""
  }`;
  if (lastInitialKeyRef.current !== currentInitialKey) {
    lastInitialKeyRef.current = currentInitialKey;
    remoteDocument.current = initialDocument;
    wasSaveNowCalled.current = false;
    if (initialDocument === null) {
      initialConfigInCaseOfMissingDocument.current = deepClone(
        editorContext.form.values
      );
    }
  }

  const lastSavedValuesRef = useRef<NoCodeComponentEntry>(
    editorContext.form.values
  );

  const editorContextRef = useRef(editorContext);
  editorContextRef.current = editorContext;

  const onTick = useCallback(async () => {
    const { current: editorContext } = editorContextRef;

    // Playground mode is a special case, we don't want to save anything
    if (editorContext.readOnly) {
      return;
    }

    const localConfig = editorContext.form.values;
    if (
      remoteDocument.current !== null &&
      localConfig === lastSavedValuesRef.current
    ) {
      return;
    }

    const localConfigSnapshot = getConfigSnapshot(localConfig);

    const previousConfig = remoteDocument.current
      ? remoteDocument.current.entry
      : (initialConfigInCaseOfMissingDocument.current as NoCodeComponentEntry);

    const previousConfigSnapshot = getConfigSnapshot(previousConfig);

    const isConfigTheSame = deepCompare(
      localConfigSnapshot,
      previousConfigSnapshot
    );

    const configToSaveWithLocalisedFlag = addLocalizedFlag(
      localConfigSnapshot,
      editorContext
    );

    async function runSaveCallback() {
      if (remoteDocument.current) {
        await editorContext.save(remoteDocument.current);
      }
    }

    // New document
    if (remoteDocument.current === null) {
      // There must be at least one change in order to create a new document, we're not storing empty temporary documents
      if (isConfigTheSame) {
        lastSavedValuesRef.current = localConfig;
        return;
      }

      const newDocument = await editorContext.backend.documents.create({
        entry: configToSaveWithLocalisedFlag,
      });

      remoteDocument.current = {
        ...newDocument,
      };

      Object.assign(remoteDocument.current, {
        config: {
          config: configToSaveWithLocalisedFlag,
        },
      });

      lastSavedValuesRef.current = localConfig;
      await runSaveCallback();
    }
    // Document update
    else {
      const latestDocument = await editorContext.backend.documents.get({
        id: remoteDocument.current.id,
      });

      const latestRemoteDocumentVersion = latestDocument.version ?? -1;

      const isNewerDocumentVersionAvailable =
        remoteDocument.current.version < latestRemoteDocumentVersion;

      // Newer version of document is available
      if (isNewerDocumentVersionAvailable) {
        const latestConfig = removeLocalizedFlag(
          latestDocument.entry,
          editorContext
        );

        editorContext.actions.runChange(() => {
          editorContext.form.change("", latestConfig);
          return [];
        });

        remoteDocument.current = latestDocument;
        lastSavedValuesRef.current = latestConfig;

        // Notify when local config was modified
        if (!isConfigTheSame) {
          editorContext.actions.notify(
            "Remote changes detected, local changes have been overwritten."
          );
        }

        return;
      }
      // No remote change occurred
      else {
        if (isConfigTheSame) {
          lastSavedValuesRef.current = localConfig;
        } else {
          const updatedDocument = await editorContext.backend.documents.update({
            id: remoteDocument.current.id,
            entry: configToSaveWithLocalisedFlag,
            version: remoteDocument.current.version,
          });

          remoteDocument.current.entry = localConfigSnapshot;
          remoteDocument.current.version = updatedDocument.version;
          lastSavedValuesRef.current = localConfig;

          await runSaveCallback();
        }
      }
    }
  }, []);

  const inProgress = useRef<Promise<void> | null>(null);

  useEffect(() => {
    if (
      remoteDocument.current !== null &&
      lastInitialKeyRef.current ===
        `${initialDocument?.id ?? ""}:${initialDocument?.version ?? ""}`
    ) {
      lastSavedValuesRef.current = editorContextRef.current.form.values;
    }
  }, [initialDocument?.id, initialDocument?.version]);

  useEffect(() => {
    let idleHandle: number | null = null;

    const scheduleIdleTick = () => {
      // We ignore ticks when previous requests are in progress
      if (inProgress.current !== null || wasSaveNowCalled.current) {
        return;
      }

      const run = () => {
        idleHandle = null;
        if (inProgress.current !== null || wasSaveNowCalled.current) {
          return;
        }
        inProgress.current = onTick().finally(() => {
          inProgress.current = null;
        });
      };

      const win = typeof window !== "undefined" ? (window as any) : undefined;
      if (win && typeof win.requestIdleCallback === "function") {
        idleHandle = win.requestIdleCallback(run, { timeout: 2000 });
      } else {
        run();
      }
    };

    const interval = setInterval(scheduleIdleTick, 5000);

    return () => {
      clearInterval(interval);
      const win = typeof window !== "undefined" ? (window as any) : undefined;
      if (
        idleHandle !== null &&
        win &&
        typeof win.cancelIdleCallback === "function"
      ) {
        win.cancelIdleCallback(idleHandle);
      }
    };
  }, [initialDocument, onTick]);

  const flushSave = useCallback(async () => {
    const { current: promise } = inProgress;

    // Wait until inProgress is resolved
    if (promise) {
      try {
        await promise;
      } catch (err) {
        // noop
      }
    }

    await onTick();
  }, [onTick]);

  const saveNow = useCallback(async () => {
    wasSaveNowCalled.current = true;
    await flushSave();
  }, [flushSave]);

  return { saveNow, flushSave };
}

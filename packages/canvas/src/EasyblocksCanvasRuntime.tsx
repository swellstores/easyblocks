import React, {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import {
  DndContext,
  MouseSensor,
  pointerWithin,
  rectIntersection,
  useSensor,
  type CollisionDetection,
  type DragCancelEvent,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { SortableContext } from "@dnd-kit/sortable";
import {
  Easyblocks,
  type NoCodeComponentEntry,
} from "@lololabs/easyblocks-core";
import {
  EasyblocksCanvasProvider,
  EasyblocksMetadataProvider,
  RichTextEditor,
  TextEditor,
  configTraverse,
  itemMoved,
  useEasyblocksCanvasContext,
} from "@lololabs/easyblocks-core/_internals";
import { EditableComponentBuilder, TypePlaceholder } from "./BlocksControls";
import { CanvasRuntimeStore, RuntimeStoreContext } from "./CanvasRuntimeStore";
import { CANVAS_GLOBAL_STYLES } from "./canvasStyles";
import { useCanvasKeyboardShortcuts } from "./useCanvasKeyboardShortcuts";

export interface EasyblocksCanvasRuntimeProps {
  components: Record<string, React.ComponentType<any>>;
  loadingFallback?: React.ReactNode;
}

function ifValidPlacement(
  value: string | undefined
): "before" | "after" | undefined {
  if (value === "before" || value === "after") {
    return value;
  }
  return undefined;
}

const customCollisionDetection: CollisionDetection = (args) => {
  const pointerCollisions = pointerWithin(args);
  if (pointerCollisions.length > 0) return pointerCollisions;
  return rectIntersection(args);
};

function getSortableItems(
  formValues: NoCodeComponentEntry,
  definitions: any
): string[] {
  const sortableItems: string[] = [];
  if (!definitions?.components?.length) return sortableItems;
  configTraverse(
    formValues,
    { definitions } as any,
    ({ value, schemaProp, config }) => {
      if (schemaProp.type === "component-collection" && Array.isArray(value)) {
        if (value.length === 0) {
          sortableItems.push(`placeholder.${config._id}`);
          return;
        }
        sortableItems.push(`${value[0]._id}.before`);
        for (let i = 0; i < value.length; i++) {
          sortableItems.push(value[i]._id);
        }
        sortableItems.push(`${value[value.length - 1]._id}.after`);
      }
    }
  );
  return sortableItems;
}

const subscribeNoop = () => () => {};
const getIsInIframe = () =>
  typeof window !== "undefined" && window.self !== window.top;
const getIsInIframeServer = () => false;

function EasyblocksCanvasInner({
  loadingFallback,
}: {
  loadingFallback?: React.ReactNode;
}) {
  const rawCanvasContext = useEasyblocksCanvasContext() as any;
  const canvasContext = useDeferredValue(rawCanvasContext);
  const store = useMemo(() => new CanvasRuntimeStore(), []);

  const enabled = useSyncExternalStore(
    subscribeNoop,
    getIsInIframe,
    getIsInIframeServer
  );

  useEffect(() => {
    if (window.self !== window.top) {
      window.parent.postMessage(
        { type: "@easyblocks-editor/canvas-loaded" },
        "*"
      );
    }
  }, []);

  const mouseSensor = useSensor(MouseSensor, {
    activationConstraint: { distance: 10 },
  });
  const sensors = useMemo(() => [mouseSensor], [mouseSensor]);

  const effectiveDefinitions = useMemo(() => {
    const ctxDefs = canvasContext?.definitions;
    if (
      ctxDefs &&
      Array.isArray(ctxDefs.components) &&
      ctxDefs.components.length > 0
    ) {
      return ctxDefs;
    }
    return canvasContext?.meta?.vars?.definitions ?? { components: [] };
  }, [canvasContext?.definitions, canvasContext?.meta?.vars?.definitions]);

  useEffect(() => {
    if (!canvasContext) return;
    store.update({
      focussedField: canvasContext.focussedField ?? [],
      formValues: canvasContext.formValues,
      definitions: effectiveDefinitions,
    });
  }, [canvasContext, effectiveDefinitions, store]);

  const formValues = canvasContext?.formValues;

  useCanvasKeyboardShortcuts(
    canvasContext?.focussedField ?? [],
    formValues ?? { _id: "", _component: "" },
    effectiveDefinitions,
    Boolean(canvasContext?.disableShortcuts)
  );

  const sortableItems = useMemo(() => {
    if (!formValues) return [];
    return getSortableItems(formValues, effectiveDefinitions);
  }, [formValues, effectiveDefinitions]);

  const handleDragStart = useCallback((event: DragStartEvent) => {
    document.documentElement.style.cursor = "grabbing";
    void event;
    window.parent.postMessage(
      { type: "@easyblocks-editor/focus", payload: { target: [] } },
      "*"
    );
  }, []);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    document.documentElement.style.cursor = "";
    const activePath = event.active?.data?.current?.path as string | undefined;
    if (!activePath) return;

    if (event.over) {
      const overPath = event.over?.data?.current?.path as string | undefined;
      if (event.over.id === event.active.id || !overPath) {
        window.parent.postMessage(
          { type: "@easyblocks-editor/focus", payload: { target: activePath } },
          "*"
        );
      } else {
        const placement = ifValidPlacement(
          event.over.id.toString().split(".")[1]
        );
        const movedEvent = itemMoved({
          fromPath: activePath,
          toPath: overPath,
          placement,
        });
        requestAnimationFrame(() => {
          window.parent.postMessage(movedEvent, "*");
        });
      }
    } else {
      window.parent.postMessage(
        { type: "@easyblocks-editor/focus", payload: { target: activePath } },
        "*"
      );
    }
  }, []);

  const handleDragCancel = useCallback((event: DragCancelEvent) => {
    document.documentElement.style.cursor = "";
    const activePath = event.active?.data?.current?.path as string | undefined;
    if (activePath) {
      window.parent.postMessage(
        { type: "@easyblocks-editor/focus", payload: { target: activePath } },
        "*"
      );
    }
  }, []);

  if (!enabled || !canvasContext) {
    if (loadingFallback !== undefined) {
      return <>{loadingFallback}</>;
    }
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "13px",
          color: "#64748b",
        }}
      >
        Loading canvas...
      </div>
    );
  }

  const { meta, compiled, externalData, components, isEditing } = canvasContext;

  return (
    <RuntimeStoreContext.Provider value={store}>
      <EasyblocksMetadataProvider meta={meta}>
        <div
          onClick={() => {
            if (isEditing) {
              window.parent.postMessage(
                { type: "@easyblocks-editor/focus", payload: { target: [] } },
                "*"
              );
            }
          }}
        >
          {isEditing ? (
            <div style={{ minHeight: "100vh" }}>
              <style
                dangerouslySetInnerHTML={{ __html: CANVAS_GLOBAL_STYLES }}
              />
              <DndContext
                sensors={sensors}
                collisionDetection={customCollisionDetection}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                onDragCancel={handleDragCancel}
              >
                <SortableContext items={sortableItems}>
                  <Easyblocks
                    renderableDocument={{
                      renderableContent: compiled,
                      meta,
                    }}
                    externalData={externalData}
                    components={components}
                  />
                </SortableContext>
              </DndContext>
            </div>
          ) : (
            <Easyblocks
              renderableDocument={{
                renderableContent: compiled,
                meta,
              }}
              externalData={externalData}
              components={components}
            />
          )}
        </div>
      </EasyblocksMetadataProvider>
    </RuntimeStoreContext.Provider>
  );
}

/**
 * Lightweight standalone canvas runtime for the Easyblocks iframe route.
 * Zero dependency on `@lololabs/easyblocks-editor`, `styled-components`, or `final-form`.
 */
export function EasyblocksCanvasRuntime({
  components,
  loadingFallback,
}: EasyblocksCanvasRuntimeProps) {
  const mergedComponents = useMemo(
    () => ({
      ...components,
      "@easyblocks/rich-text.editor": RichTextEditor,
      "@easyblocks/text.editor": TextEditor,
      "EditableComponentBuilder.editor": EditableComponentBuilder,
      Placeholder: TypePlaceholder,
    }),
    [components]
  );

  return (
    <EasyblocksCanvasProvider components={mergedComponents}>
      <EasyblocksCanvasInner loadingFallback={loadingFallback} />
    </EasyblocksCanvasProvider>
  );
}

import React, {
  Fragment,
  memo,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useDndContext } from "@dnd-kit/core";
import {
  horizontalListSortingStrategy,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import type { PlaceholderAppearance } from "@lololabs/easyblocks-core";
import {
  ComponentBuilder,
  parsePath,
  useEasyblocksMetadata,
  type ComponentBuilderProps,
} from "@lololabs/easyblocks-core/_internals";
import { RuntimeStoreContext, useBlockFocusFlags } from "./CanvasRuntimeStore";
import { getStaticCanvasClasses } from "./canvasStyles";
import { useUpdateFramePosition } from "./useUpdateFramePosition";

function toArray<T>(val: T | T[] | undefined): T[] {
  if (val === undefined) return [];
  return Array.isArray(val) ? val : [val];
}

function isPathsParentEqual(path1: string, path2: string): boolean {
  const parts1 = path1.split(".");
  const parts2 = path2.split(".");
  return parts1.slice(0, -1).join(".") === parts2.slice(0, -1).join(".");
}

const DroppablePlaceholder = memo(function DroppablePlaceholder({
  id,
  direction,
  path,
  position,
}: {
  id: string;
  direction: string;
  path: string;
  position: "before" | "after";
}) {
  const meta = useEasyblocksMetadata();
  const classes = getStaticCanvasClasses(meta.stitches);

  const { isOver, activeIndex, index, setNodeRef, attributes, listeners } =
    useSortable({
      id: `${id}.${position}`,
      data: { path },
      disabled: { draggable: true, droppable: false },
    });
  const isInsertingBefore = activeIndex > index;

  return (
    <div
      data-draggable-over={isOver}
      data-direction={direction}
      data-position={position}
      data-insert-pos={isInsertingBefore ? "before" : "after"}
      className={classes.dropPlaceholder().className}
      ref={setNodeRef}
      {...attributes}
      {...listeners}
    />
  );
});

const BlocksControls = memo(function BlocksControls({
  children,
  path,
  disabled,
  direction,
  id,
  index,
  length,
}: {
  children: React.ReactNode;
  path: string;
  disabled?: boolean;
  direction: "horizontal" | "vertical";
  id: string;
  index: number;
  length: number;
}) {
  const store = useContext(RuntimeStoreContext);
  const meta = useEasyblocksMetadata();
  const dndContext = useDndContext();
  const [node, setNode] = useState<HTMLElement | null>(null);

  const {
    isActive,
    isChildComponentActive,
    isAncestorComponentActive,
    isSiblingComponentActive,
    isMultiSelection,
  } = useBlockFocusFlags(path);

  useUpdateFramePosition(node, Boolean(disabled) || !isActive);

  const formValues = store?.snapshot.formValues;
  const entryPathParseResult = useMemo(() => {
    if (!formValues) return null;
    try {
      return parsePath(path, { values: formValues });
    } catch {
      return null;
    }
  }, [formValues, path]);

  const parentTemplateId = entryPathParseResult?.parent?.templateId;
  const parentFieldName = entryPathParseResult?.parent?.fieldName;

  const entryComponentDefinition = parentTemplateId
    ? meta.vars.definitions.components.find(
        (c: any) => c.id === parentTemplateId
      )
    : undefined;

  const isEntryComponentOrComponentFixed = Boolean(
    entryComponentDefinition?.schema.some(
      (s: any) => s.prop === parentFieldName && s.type === "component"
    )
  );

  const draggedPath = dndContext.active?.data?.current?.path as
    | string
    | undefined;
  const draggedEntryParse = useMemo(() => {
    if (!draggedPath || !formValues) return null;
    try {
      return parsePath(draggedPath, { values: formValues });
    } catch {
      return null;
    }
  }, [draggedPath, formValues]);

  const draggedComponentDefinition = draggedEntryParse
    ? meta.vars.definitions.components.find(
        (c: any) => c.id === draggedEntryParse.templateId
      )
    : null;

  const allowedTypes = useMemo(() => {
    if (!entryComponentDefinition) return [];
    const collectionProps = entryComponentDefinition.schema.filter(
      (s: any) => s.type === "component-collection"
    );
    return Array.from(
      new Set(collectionProps.flatMap((s: any) => s.accepts || []))
    );
  }, [entryComponentDefinition]);

  const canDraggedComponentBeDropped =
    entryComponentDefinition && draggedComponentDefinition
      ? allowedTypes.some(
          (type) =>
            toArray(draggedComponentDefinition.type ?? []).includes(type) ||
            draggedComponentDefinition.id === type
        )
      : true;

  const isDroppableDisabled =
    Boolean(disabled) ||
    isEntryComponentOrComponentFixed ||
    !canDraggedComponentBeDropped;

  const sortable = useSortable({
    id,
    data: { path },
    disabled: {
      draggable:
        Boolean(disabled) ||
        isMultiSelection ||
        isEntryComponentOrComponentFixed ||
        (!isActive &&
          !isAncestorComponentActive &&
          !isSiblingComponentActive &&
          !isChildComponentActive),
      droppable: isDroppableDisabled,
    },
    strategy:
      direction === "horizontal"
        ? horizontalListSortingStrategy
        : verticalListSortingStrategy,
  });

  useEffect(() => {
    return () => {
      if (!store) return;
      const currentFocus = store.snapshot.focussedField;
      if (
        isActive &&
        node &&
        !window.document.contains(node) &&
        path === currentFocus[0]
      ) {
        window.parent.postMessage(
          { type: "@easyblocks-editor/focus", payload: { target: [] } },
          "*"
        );
      }
    };
  }, [isActive, node, path, store]);

  if (disabled) {
    return <Fragment>{children}</Fragment>;
  }

  const classes = getStaticCanvasClasses(meta.stitches);
  const isInsertingBefore = sortable.activeIndex > sortable.index;
  const isActivePathInDifferentCollection =
    Boolean(draggedPath) && !isPathsParentEqual(draggedPath!, path);

  const focusOnBlock = (event: React.MouseEvent<HTMLDivElement>) => {
    event.stopPropagation();
    if (!isActive) {
      event.preventDefault();
    } else {
      return;
    }
    const targetEl = event.target instanceof HTMLElement ? event.target : null;
    const closestEditable = targetEl?.closest('[contenteditable="true"]');
    const isActiveContentEditable =
      document.activeElement?.getAttribute("contenteditable") === "true";
    if (closestEditable || isActiveContentEditable) {
      return;
    }

    const currentFocus = store?.snapshot.focussedField ?? [];
    const isMultipleSelection = event.shiftKey;
    let nextFocusedField: string[] | string = path;
    if (isMultipleSelection) {
      if (currentFocus.includes(path)) {
        const filtered = currentFocus.filter((f) => f !== path);
        nextFocusedField = filtered.length > 0 ? filtered : [];
      } else {
        nextFocusedField = [...currentFocus, path];
      }
    }

    window.parent.postMessage(
      {
        type: "@easyblocks-editor/focus",
        payload: { target: nextFocusedField },
      },
      "*"
    );
    if (isMultipleSelection) {
      document.getSelection()?.removeAllRanges();
    }
  };

  return (
    <Fragment>
      {!isDroppableDisabled &&
        isActivePathInDifferentCollection &&
        sortable.activeIndex < sortable.index &&
        index === 0 && (
          <DroppablePlaceholder
            id={id}
            direction={direction}
            path={path}
            position="before"
          />
        )}
      <div
        data-active={isActive}
        data-children-selection-disabled={!isActive && !isChildComponentActive}
        data-draggable-dragging={sortable.active !== null}
        data-draggable-over={sortable.isOver}
        data-draggable-active={
          sortable.active !== null && sortable.active?.id === id
        }
        data-direction={direction}
        data-insert-pos={isInsertingBefore ? "before" : "after"}
        className={classes.wrapper().className}
        ref={(el) => {
          setNode(el);
          sortable.setNodeRef(el);
        }}
        onClick={focusOnBlock}
        {...sortable.attributes}
        {...sortable.listeners}
      >
        {children}
      </div>
      {!isDroppableDisabled &&
        isActivePathInDifferentCollection &&
        sortable.activeIndex > sortable.index &&
        index === length - 1 && (
          <DroppablePlaceholder
            id={id}
            direction={direction}
            path={path}
            position="after"
          />
        )}
    </Fragment>
  );
});

export type EditableComponentBuilderProps = ComponentBuilderProps & {
  index: number;
  length: number;
};

export const EditableComponentBuilder = memo(function EditableComponentBuilder(
  props: EditableComponentBuilderProps
) {
  const { path, compiled, index, length, components, ...restPassedProps } =
    props;
  return (
    <BlocksControls
      path={path}
      id={compiled._id}
      disabled={compiled.__editing?.noInline}
      direction={compiled.__editing?.direction ?? "vertical"}
      index={index}
      length={length}
    >
      <ComponentBuilder
        compiled={compiled}
        path={path}
        passedProps={restPassedProps}
        components={components}
      />
    </BlocksControls>
  );
});

const DEFAULT_APPEARANCE_BY_TYPE: Record<string, PlaceholderAppearance> = {
  section: { label: "Add section", aspectRatio: 3.2 },
  card: { label: "Add card", aspectRatio: 0.7 },
  button: { label: "Add button", width: 250, height: 50 },
  item: { label: "Add item", height: 50 },
  image: { label: "Add image", aspectRatio: 1 },
  icon: { label: "Pick icon", width: 50, height: 50 },
};

export function TypePlaceholder(props: {
  id: string;
  path: string;
  type: string;
  appearance?: PlaceholderAppearance;
  onClick: () => void;
}) {
  const store = useContext(RuntimeStoreContext);
  const meta = useEasyblocksMetadata();
  const dndContext = useDndContext();
  const classes = getStaticCanvasClasses(meta.stitches);

  const draggedPath = dndContext.active?.data?.current?.path as
    | string
    | undefined;
  const formValues = store?.snapshot.formValues;
  const draggedEntry = useMemo(() => {
    if (!draggedPath || !formValues) return null;
    try {
      return parsePath(draggedPath, { values: formValues });
    } catch {
      return null;
    }
  }, [draggedPath, formValues]);

  const draggedDef = draggedEntry
    ? meta.vars.definitions.components.find(
        (c: any) => c.id === draggedEntry.templateId
      )
    : null;
  const canDrop = draggedDef
    ? toArray(draggedDef.type ?? []).includes(props.type)
    : true;

  const { isOver, active, setDroppableNodeRef, attributes, listeners } =
    useSortable({
      id: `placeholder.${props.id}`,
      data: { path: props.path },
      disabled: { draggable: true, droppable: !canDrop },
    });

  const appearance = props.appearance ??
    DEFAULT_APPEARANCE_BY_TYPE[props.type] ?? {
      label: "Add",
      width: 160,
      height: 50,
    };

  const boxStyle: React.CSSProperties = {
    position: "relative",
    width: "100%",
  };
  if (appearance.height) {
    boxStyle.height = `${appearance.height}px`;
  } else if (appearance.aspectRatio) {
    boxStyle.paddingBottom = `${(1 / appearance.aspectRatio) * 100}%`;
  } else {
    boxStyle.height = "64px";
  }

  return (
    <div
      className={classes.placeholderRoot().className}
      style={{ width: appearance.width ? `${appearance.width}px` : "auto" }}
      ref={setDroppableNodeRef}
      {...attributes}
      {...listeners}
    >
      <div style={boxStyle} />
      <div
        className={classes.placeholderContent().className}
        data-draggable-over={isOver}
        data-draggable-dragging={active !== null}
        onClick={(e) => {
          e.stopPropagation();
          props.onClick();
        }}
      >
        + {appearance.label || "Add"}
      </div>
    </div>
  );
}

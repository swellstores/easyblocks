export const CANVAS_GLOBAL_STYLES = `
  [class^=BlocksMenu] {
    display: none !important;
  }
  body {
    margin: 0;
    padding: 0;
    overflow-x: hidden;
  }
  :root {
    --tina-color-primary-light: #2296fe;
    --tina-color-primary: #2296fe;
    --tina-color-primary-dark: #0574e4;
    --tina-z-index-2: 1500;
    --tina-shadow-big: 0px 2px 3px rgba(0, 0, 0, 0.05), 0 4px 12px rgba(0, 0, 0, 0.1);
  }
`;

export interface StaticCanvasClasses {
  wrapper: () => { className: string };
  dropPlaceholder: () => { className: string };
  placeholderRoot: () => { className: string };
  placeholderContent: () => { className: string };
}

const stitchesClassCache = new WeakMap<object, StaticCanvasClasses>();

export function getStaticCanvasClasses(stitches: any): StaticCanvasClasses {
  const cached = stitchesClassCache.get(stitches);
  if (cached) return cached;

  const wrapper = stitches.css({
    position: "relative",
    display: "grid",
    "&[data-children-selection-disabled=true] *": {
      pointerEvents: "none !important",
      userSelect: "none !important",
    },
    "&[data-draggable-active=false]::after": {
      content: "''",
      boxSizing: "border-box",
      display: "block",
      position: "absolute",
      left: 0,
      top: 0,
      width: "100%",
      height: "100%",
      border: "1px solid var(--tina-color-primary)",
      opacity: 0,
      pointerEvents: "none",
      userSelect: "none",
      transition: "opacity 100ms ease",
      boxShadow: "var(--tina-shadow-big)",
      zIndex: "var(--tina-z-index-2)",
    },
    "&[data-active=true]::after": {
      opacity: 1,
    },
    "&:hover::after": {
      opacity: 0.5,
    },
    "&[data-active=true]:hover::after": {
      opacity: 1,
    },
    "&[data-draggable-over=true]::before": {
      position: "absolute",
      display: "block",
      content: "''",
      backgroundColor: "#2563eb",
      zIndex: 9999999,
      left: 0,
      right: 0,
      width: "100%",
      height: "4px",
    },
    "&[data-direction=vertical][data-insert-pos=before][data-draggable-over=true]::before":
      {
        top: "0px",
      },
    "&[data-direction=vertical][data-insert-pos=after][data-draggable-over=true]::before":
      {
        bottom: "0px",
      },
    "&[data-direction=horizontal][data-draggable-over=true]::before": {
      top: 0,
      bottom: 0,
      height: "100%",
      width: "4px",
    },
    "&[data-direction=horizontal][data-insert-pos=before][data-draggable-over=true]::before":
      {
        left: "0px",
        right: "auto",
      },
    "&[data-direction=horizontal][data-insert-pos=after][data-draggable-over=true]::before":
      {
        right: "0px",
        left: "auto",
      },
    "&[data-draggable-active=true]": {
      opacity: 0.5,
    },
    "&[data-draggable-dragging=true]": {
      cursor: "grabbing",
    },
  });

  const dropPlaceholder = stitches.css({
    position: "absolute",
    height: "100%",
    background: "transparent",
    width: "100%",
    "&[data-direction=vertical][data-position=before]": {
      top: "-100%",
      left: 0,
    },
    "&[data-direction=vertical][data-position=after]": {
      bottom: "-100%",
      left: 0,
    },
    "&[data-direction=horizontal][data-position=before]": {
      left: "-100%",
      top: 0,
    },
    "&[data-direction=horizontal][data-position=after]": {
      right: "-100%",
      top: 0,
    },
    "&::before": {
      display: "block",
      content: "''",
      backgroundColor: "#2563eb",
      zIndex: 9999999,
      position: "absolute",
      opacity: 0,
    },
    "&[data-draggable-over=true]::before": {
      opacity: 1,
      left: 0,
      right: 0,
      width: "100%",
      height: "4px",
    },
    "&[data-direction=vertical][data-insert-pos=before][data-draggable-over=true]::before":
      {
        top: "0px",
      },
    "&[data-direction=vertical][data-insert-pos=after][data-draggable-over=true]::before":
      {
        bottom: "0px",
      },
    "&[data-direction=horizontal][data-draggable-over=true]::before": {
      top: 0,
      bottom: 0,
      height: "100%",
      width: "4px",
    },
    "&[data-direction=horizontal][data-insert-pos=before][data-draggable-over=true]::before":
      {
        left: "0px",
        right: "auto",
      },
    "&[data-direction=horizontal][data-insert-pos=after][data-draggable-over=true]::before":
      {
        right: "0px",
        left: "auto",
      },
  });

  const placeholderRoot = stitches.css({
    border: "1px dashed #2563eb",
    position: "relative",
    height: "auto",
    transition: "all 0.1s",
    borderRadius: "6px",
  });

  const placeholderContent = stitches.css({
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    display: "flex",
    color: "#2563eb",
    justifyContent: "center",
    alignItems: "center",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: 500,
    fontFamily: "Inter, system-ui, sans-serif",
    "&:hover": {
      backgroundColor: "rgba(37, 99, 235, 0.08)",
    },
    "&[data-draggable-over=true]": {
      backgroundColor: "rgba(37, 99, 235, 0.08)",
    },
    "&[data-draggable-dragging=true]": {
      cursor: "grabbing",
    },
  });

  const bundle: StaticCanvasClasses = {
    wrapper,
    dropPlaceholder,
    placeholderRoot,
    placeholderContent,
  };
  stitchesClassCache.set(stitches, bundle);
  return bundle;
}

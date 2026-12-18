import React, {
  type ElementType,
  type ReactElement,
  type ReactNode,
} from "react";
import type { NoCodeComponentProps } from "../types";

export type EasyblocksBoxElement<P = Record<string, unknown>> = ReactElement<
  React.HTMLAttributes<HTMLElement> & {
    as?: ElementType;
    href?: string;
    target?: string;
    rel?: string;
    src?: string;
    alt?: string;
  } & P
>;

/**
 * Safely renders a compiled Easyblocks `<Box />` ForwardRef element (which cannot be invoked
 * as a JSX tag like `<Root>...</Root>`), falling back to a plain element if needed.
 * Pass `undefined` for `children` on void elements such as `<img>`.
 */
export function renderBox(
  boxElement: EasyblocksBoxElement | ReactNode,
  extraProps?: Record<string, unknown>,
  children?: ReactNode
): ReactElement {
  if (React.isValidElement(boxElement)) {
    return children === undefined
      ? React.cloneElement(
          boxElement as ReactElement<Record<string, unknown>>,
          extraProps
        )
      : React.cloneElement(
          boxElement as ReactElement<Record<string, unknown>>,
          extraProps,
          children
        );
  }
  const tag = (extraProps?.as as ElementType) || "div";
  const { as: _as, ...domProps } = extraProps ?? {};
  void _as;
  return React.createElement(tag, domProps, children);
}

/**
 * Normalizes a text prop that may be either a plain string or a compiled `{ value: string }` object.
 */
export function resolveTextValue(text: unknown): string {
  if (typeof text === "string") {
    return text;
  }
  if (text && typeof text === "object" && "value" in text) {
    const val = (text as { value?: unknown }).value;
    if (typeof val === "string") {
      return val;
    }
  }
  return "";
}

/**
 * Returns offscreen paint containment styles (`content-visibility: auto`) for unselected sections
 * to speed up rendering of long pages while keeping the currently selected block eagerly painted.
 */
export function getSectionPaintStyle(
  easyblocks?: NoCodeComponentProps["__easyblocks"],
  intrinsicHeight = 420
): React.CSSProperties | undefined {
  if (easyblocks?.isSelected) {
    return undefined;
  }
  return {
    contentVisibility: "auto",
    containIntrinsicSize: `auto ${intrinsicHeight}px`,
  };
}

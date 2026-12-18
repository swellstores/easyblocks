import React, { ReactNode } from "react";
import styled, { css } from "styled-components";
import { Colors } from "./colors";
import { Fonts } from "./fonts";
import { Icon } from "./icons";

export type ControlProps = {
  icon?: Icon;
  iconBlack?: boolean;
  controlSize?: any;
  iconOnly?: boolean;
  error?: boolean;
  withBorder?: boolean;
  hasError?: boolean;
  disabled?: boolean;
};

function sizing(p: ControlProps) {
  const height = p.controlSize === "tiny" ? 24 : 32;
  const paddingHorizontal = p.controlSize === "tiny" ? 4 : 10;
  let paddingIcon = paddingHorizontal + (p.icon ? 20 : 0);

  if (p.iconOnly) {
    paddingIcon = 0;
  }

  return {
    height: height + "px",
    width:
      p.controlSize === "full-width"
        ? "100%"
        : p.iconOnly
        ? height + "px"
        : "auto",
    paddingHorizontal: paddingHorizontal + "px",
    paddingVertical: p.controlSize === "tiny" ? "4px" : "6px",
    paddingIcon: paddingIcon + "px",
  };
}

const Root = styled.div<ControlProps>`
  position: relative;
  height: ${(p) => sizing(p).height};
  width: ${(p) => sizing(p).width};
  color: var(--eb-text, #0f172a);
  background-color: var(--eb-surface-muted, #f8fafc);

  ${(p) => {
    const baseOutline = `box-shadow: inset 0 0 0 1px ${
      p.hasError ? Colors.red : "var(--eb-border, #e2e8f0)"
    };`;
    const hoverOutline = `
      background-color: var(--eb-surface-hover, #f1f5f9);
      box-shadow: inset 0 0 0 1px ${
        p.hasError ? Colors.red : "var(--eb-border-hover, #cbd5e1)"
      };
      .ss-arrow {
        color: black;
      }
    `;

    if (p.disabled) {
      return `
        ${baseOutline}
        color: ${Colors.black40};
      `;
    }

    return `
      ${baseOutline}
      &:hover {
        ${hoverOutline}
      }
    `;
  }}

  &:focus-within {
    background-color: var(--eb-surface, #ffffff);
    box-shadow: inset 0 0 0 1px
        ${(p) => (p.hasError ? Colors.red : "var(--eb-accent, #2563eb)")},
      0 0 0 3px
        ${(p) =>
          p.hasError
            ? "rgba(239, 68, 68, 0.14)"
            : "var(--eb-accent-ring, rgba(37, 99, 235, 0.14))"};
    .ss-arrow {
      color: black;
    }
  }

  transition: background-color 120ms ease, box-shadow 120ms ease;
  border-radius: 7px;
  display: inline-block;

  ${Fonts.body};
`;

const IconContainer = styled.div<ControlProps>`
  color: ${(p) => (p.iconBlack ? "black" : Colors.black40)};
  position: absolute;
  left: ${(p) => sizing(p).paddingHorizontal};
  top: ${(p) => sizing(p).paddingVertical};
  pointer-events: none;
`;

export const ControlContainer: React.FC<
  ControlProps & { children: ReactNode; className?: string }
> = ({ className, ...props }) => {
  const Icon = props.icon;

  return (
    <Root className={className} {...props}>
      {Icon && (
        <IconContainer {...props}>
          <Icon />
        </IconContainer>
      )}
      {props.children}
    </Root>
  );
};

export function getControlPadding() {
  return css<ControlProps>`
    padding-left: ${(p) => sizing(p).paddingIcon};
    padding-right: ${(p) => sizing(p).paddingHorizontal};
  `;
}

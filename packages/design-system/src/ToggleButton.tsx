import React, { ReactNode } from "react";
import styled from "styled-components";
import { Colors } from "./colors";
import {
  ControlContainer,
  ControlProps,
  getControlPadding,
} from "./ControlContainer";

/**
 * TODO: this toggle button doesn't make much sense from semantic perspective
 */

export type ToggleButtonProps = ControlProps & {
  value?: string;
  selected?: boolean;
  hideLabel?: boolean;
  onChange?: (val: boolean) => void;
};

const StyledButton = styled.button<ToggleButtonProps>`
  all: unset;
  box-sizing: border-box;

  width: 100%;
  height: 100%;

  outline: none;
  border: none;
  ${getControlPadding()}
  ${(p) => (p.hideLabel ? "padding-right: 0;" : "")}

  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  color: ${(p) =>
    p.selected ? "var(--eb-text, #0f172a)" : "var(--eb-text-muted, #64748b)"};
  background-color: ${(p) =>
    p.selected ? "var(--eb-surface, #ffffff)" : "transparent"};
  box-shadow: ${(p) =>
    p.selected ? "0 1px 2px rgba(15, 23, 42, 0.08)" : "none"};
  transition: background-color 120ms ease, color 120ms ease,
    box-shadow 120ms ease;
`;

export const ToggleButton = (
  props: ToggleButtonProps & {
    children: string /* children must be a string */;
  }
) => {
  const { onChange, ...restProps } = props;

  return (
    <ControlContainer {...props} iconBlack={true} iconOnly={props.hideLabel}>
      <StyledButton
        {...restProps}
        data-selected={props.selected ? "true" : "false"}
        aria-label={props.children}
        onClick={() => {
          props.onChange?.(!props.selected);
        }}
      >
        {props.hideLabel ? null : props.children}
      </StyledButton>
    </ControlContainer>
  );
};

export type SelectInlineProps = {
  children: ReactNode;
  value: string | null | undefined;
  onChange: (value: string) => void;
};

const SelectInlineRoot = styled.div`
  display: flex;
  flex-direction: row;
  gap: 2px;
  flex-wrap: nowrap;
  background-color: var(--eb-surface-hover, #f1f5f9);
  padding: 3px;
  border-radius: 8px;
  box-shadow: inset 0 0 0 1px var(--eb-border, #e2e8f0);

  & > div {
    height: 26px;
    background-color: transparent;
    box-shadow: none;
    border-radius: 6px;
  }

  & > div:hover,
  & > div:focus-within {
    background-color: transparent;
    box-shadow: none;
  }
`;

export const SelectInline: React.FC<SelectInlineProps> = (props) => {
  const buttons = React.Children.toArray(
    props.children
  ) as React.ReactElement[];

  return (
    <SelectInlineRoot>
      {buttons.map((button) => {
        return React.cloneElement(button, {
          selected: button.props.value === props.value,
          onChange: () => {
            props.onChange(button.props.value);
          },
        });
      })}
    </SelectInlineRoot>
  );
};

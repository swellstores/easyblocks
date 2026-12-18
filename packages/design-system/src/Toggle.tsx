import React, { ChangeEvent, InputHTMLAttributes, useState } from "react";
import styled from "styled-components";
import { Colors } from "./colors";

export type ToggleProps = InputHTMLAttributes<HTMLInputElement>;

export const Toggle: React.FC<ToggleProps> = (props) => {
  const [internalChecked, setInternalChecked] = useState<boolean>(
    props.checked ?? false
  );
  const checked = props.checked === undefined ? internalChecked : props.checked;

  const { ...inputProps } = props;
  const name = inputProps.name;

  return (
    <ToggleWrap>
      <ToggleElement>
        <ToggleInput
          id={name}
          type="checkbox"
          {...inputProps}
          checked={checked}
          onChange={(e: ChangeEvent<HTMLInputElement>) => {
            setInternalChecked(e.target.checked);
            props.onChange?.(e);
          }}
        />
        <ToggleLabel htmlFor={name} role="switch" disabled={!!props.disabled}>
          <ToggleSwitch checked={checked} disabled={!!props.disabled}>
            <span></span>
          </ToggleSwitch>
        </ToggleLabel>
      </ToggleElement>
    </ToggleWrap>
  );
};

const ToggleWrap = styled.div`
  display: flex;
  align-items: center;

  > span {
    color: ${Colors.black10};
  }
`;

const ToggleElement = styled.div<{ hasToggleLabels?: boolean }>`
  position: relative;
  width: 36px;
  height: 20px;
  padding: 0;
`;

const ToggleLabel = styled.label<{
  disabled?: boolean;
}>`
  background: none;
  color: inherit;
  padding: 0;
  opacity: ${(props) => (props.disabled ? "0.4" : "1")};
  outline: none;
  width: 36px;
  height: 20px;
  display: block;
  pointer-events: ${(props) => (props.disabled ? "none" : "inherit")};
`;

const ToggleSwitch = styled.div<{ checked: boolean; disabled: boolean }>`
  position: relative;
  width: 36px;
  height: 20px;
  border-radius: 9999px;
  background-color: ${(p) =>
    p.checked && !p.disabled ? "var(--eb-accent, #2563eb)" : "#cbd5e1"};
  box-shadow: none;

  transition: background-color 150ms ease;
  pointer-events: none;
  span {
    position: absolute;
    border-radius: 9999px;
    left: 2px;
    top: 50%;
    width: 16px;
    height: 16px;
    background: #ffffff;
    box-shadow: 0 1px 3px rgba(15, 23, 42, 0.25);
    transform: translate3d(${(p) => (p.checked ? "16px" : "0")}, -50%, 0);
    transition: transform 150ms ease-out, opacity 0.1s;
  }
`;

const ToggleInput = styled.input`
  position: absolute;
  left: 0;
  top: 0;
  width: 36px;
  height: 20px;
  opacity: 0;
  margin: 0;
  cursor: ${(props) => (props.disabled ? "not-allowed" : "pointer")};
  pointer-events: auto;
`;

import {
  CheckIcon,
  ChevronDownIcon,
  // ChevronUpIcon,
} from "@radix-ui/react-icons";
import * as RadixSelect from "@radix-ui/react-select";
import React, { forwardRef, ReactNode } from "react";
import styled from "styled-components";
import { Colors } from "../colors";
import { Fonts } from "../fonts";

const SelectTrigger = styled(RadixSelect.Trigger)`
  all: unset;

  display: flex;
  align-items: center;

  ${Fonts.body};
`;

function Select(props: {
  children: ReactNode;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <RadixSelect.Root value={props.value} onValueChange={props.onChange}>
      <SelectTrigger
        css={`
          display: flex;
          gap: 4px;
          max-width: 100%;
          min-width: 120px;
          justify-content: space-between;

          box-sizing: border-box;
          height: 32px;
          padding: 0 10px;
          background-color: var(--eb-surface-muted, #f8fafc);
          border-radius: 7px;
          box-shadow: inset 0 0 0 1px var(--eb-border, #e2e8f0);
          font-size: 12.5px;
          color: var(--eb-text, #0f172a);
          transition: background-color 120ms ease, box-shadow 120ms ease;

          @media (hover: hover) {
            &:hover {
              background-color: var(--eb-surface-hover, #f1f5f9);
              box-shadow: inset 0 0 0 1px var(--eb-border-hover, #cbd5e1);
            }
          }

          &[data-state="open"] {
            background-color: var(--eb-surface, #ffffff);
            box-shadow: inset 0 0 0 1px var(--eb-accent, #2563eb),
              0 0 0 3px var(--eb-accent-ring, rgba(37, 99, 235, 0.14));
          }
        `}
      >
        <RadixSelect.Value
          css={`
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          `}
          placeholder={props.placeholder ?? "Select a value..."}
        />
        <RadixSelect.Icon>
          <ChevronDownIcon color={Colors.black40} />
        </RadixSelect.Icon>
      </SelectTrigger>
      <RadixSelect.Portal>
        <RadixSelect.Content
          css={`
            min-width: 100px;
            max-height: 600px;
            padding: 4px;
            z-index: 100200;

            background: #ffffff;
            border: 1px solid #e2e8f0;
            border-radius: 10px;
            box-shadow: 0 12px 32px rgba(15, 23, 42, 0.12),
              0 2px 6px rgba(15, 23, 42, 0.05);
          `}
        >
          {/* <RadixSelect.ScrollUpButton
            css={`
              display: flex;
              justify-content: center;
              align-items: center;
            `}
          >
            <ChevronUpIcon />
          </RadixSelect.ScrollUpButton> */}
          <RadixSelect.Viewport>{props.children}</RadixSelect.Viewport>
          {/* <RadixSelect.ScrollDownButton
            css={`
              display: flex;
              justify-content: center;
              align-items: center;
            `}
          >
            <ChevronDownIcon />
          </RadixSelect.ScrollDownButton> */}
        </RadixSelect.Content>
      </RadixSelect.Portal>
    </RadixSelect.Root>
  );
}

const SelectItemWrapper = styled(RadixSelect.Item)`
  display: flex;
  align-items: center;
  gap: 6px;
  box-sizing: border-box;
  min-height: 30px;
  padding: 0 6px;
  border-radius: 6px;

  ${Fonts.body};
  font-size: 12.5px;
  color: #1e293b;

  background: #fff;
  outline: none;

  &[data-state="unchecked"] {
    // If item is unchecked, we have to move it to the right to recompense space of the missing checkmark icon
    padding-left: calc(6px + 15px + 6px);
  }

  &[data-highlighted] {
    background: #eff6ff;
    color: #1d4ed8;
  }

  @media (hover: hover) {
    cursor: pointer;
  }
`;

const SelectItem = forwardRef<
  HTMLDivElement,
  { children: ReactNode; value: string; isDisabled?: boolean }
>((props, ref) => {
  return (
    <SelectItemWrapper
      value={props.value}
      disabled={props.isDisabled ?? false}
      ref={ref}
    >
      <RadixSelect.ItemIndicator>
        <CheckIcon color="#202123" />
      </RadixSelect.ItemIndicator>
      <RadixSelect.ItemText>{props.children}</RadixSelect.ItemText>
    </SelectItemWrapper>
  );
});

function SelectSeparator() {
  return (
    <RadixSelect.Separator
      css={`
        height: 1px;
        margin: 4px 6px;

        background: #f1f5f9;
      `}
    />
  );
}

export { Select, SelectItem, SelectSeparator };

import React, { forwardRef, ReactNode, memo } from "react";
import * as RadixToggleGroup from "@radix-ui/react-toggle-group";

import { Colors } from "../colors";

interface ToggleGroupProps {
  children: ReactNode;
  value: string;
  onChange: (value: string) => void;
}

const ToggleGroup = memo<ToggleGroupProps>(
  ({ value, children, onChange }): JSX.Element => {
    return (
      <RadixToggleGroup.Root
        type="single"
        value={value}
        onValueChange={onChange}
        css={`
          display: flex;
          background-color: var(--eb-surface-hover, #f1f5f9);
          padding: 3px;
          border-radius: 8px;
          gap: 2px;
          border: 1px solid var(--eb-border, #e2e8f0);
          flex-wrap: nowrap;
        `}
      >
        {children}
      </RadixToggleGroup.Root>
    );
  }
);

interface ToggleGroupItemProps {
  value: string;
  children: ReactNode;
}

const ToggleGroupItem = forwardRef<HTMLButtonElement, ToggleGroupItemProps>(
  function ToggleGroupItem({ value, children, ...props }, forwardedRef) {
    return (
      <RadixToggleGroup.Item
        value={value}
        css={`
          all: unset;
          box-sizing: border-box;
          height: 26px;
          width: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: transparent;
          color: var(--eb-text-muted, #64748b);
          border-radius: 6px;
          transition: background-color 120ms ease, color 120ms ease,
            box-shadow 120ms ease;

          &[aria-checked="true"] {
            background-color: #ffffff;
            color: var(--eb-text, #0f172a);
            box-shadow: 0 1px 3px rgba(15, 23, 42, 0.1),
              0 0 0 1px rgba(15, 23, 42, 0.04);
          }

          @media (hover: hover) {
            cursor: pointer;

            &:hover {
              color: var(--eb-text, #0f172a);
              background-color: rgba(255, 255, 255, 0.65);
            }

            &[aria-checked="true"]:hover {
              background-color: #ffffff;
            }
          }

          & svg {
            flex-shrink: 0;
          }
        `}
        ref={forwardedRef}
        {...props}
      >
        {children}
      </RadixToggleGroup.Item>
    );
  }
);

export { ToggleGroup, ToggleGroupItem };

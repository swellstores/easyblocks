import { InternalField } from "@lololabs/easyblocks-core/_internals";
import { Fonts, Icons, Typography } from "@easyblocks/design-system";
import { toArray } from "@easyblocks/utils";
import React, { useContext, useMemo, memo } from "react";
import styled, { css } from "styled-components";
import { useEditorContext } from "../../EditorContext";
import { Form } from "../../form";
import {
  BlockFieldPlugin,
  ExternalFieldPlugin,
  FieldMetaWrapper,
  IdentityFieldPlugin,
  NumberFieldPlugin,
  RadioGroupFieldPlugin,
  ResponsiveFieldPlugin,
  SVGPickerFieldPlugin,
  SelectFieldPlugin,
  SliderFieldPlugin,
  TextFieldPlugin,
  ToggleFieldPlugin,
  TokenFieldPlugin,
} from "../fields";
import { PanelContext } from "../fields/plugins/BlockFieldPlugin";
import { LocalFieldPlugin } from "../fields/plugins/LocalFIeld";
import { PositionFieldPlugin } from "../fields/plugins/PositionFieldPlugin";
import { FieldPlugin } from "./field-plugin";
import { createFieldController } from "./utils/createFieldController";
import { GroupDefinition } from "@lololabs/easyblocks-core";

export interface FieldBuilderProps {
  form: Form;
  field: InternalField;
  noWrap?: boolean;
  isLabelHidden?: boolean;
}

function shouldFieldBeDisplayed(field: InternalField): boolean {
  if (field.component === null) return false;

  if (Array.isArray(field.name)) {
    return true;
  }

  if (field.hidden) {
    return false;
  }

  return true;
}

const FIELD_COMPONENTS: Map<string, FieldPlugin> = [
  TextFieldPlugin,
  NumberFieldPlugin,
  ToggleFieldPlugin,
  SelectFieldPlugin,
  RadioGroupFieldPlugin,
  PositionFieldPlugin,
  BlockFieldPlugin,
  SliderFieldPlugin,
  SVGPickerFieldPlugin,
  ResponsiveFieldPlugin,
  ExternalFieldPlugin,
  TokenFieldPlugin,
  IdentityFieldPlugin,
  LocalFieldPlugin,
].reduce((map, plugin) => {
  return map.set(plugin.name, plugin);
}, new Map<string, FieldPlugin>());

export function FieldBuilder({
  form,
  field,
  noWrap,
  isLabelHidden,
}: FieldBuilderProps) {
  const editorContext = useEditorContext();

  if (!shouldFieldBeDisplayed(field)) {
    return null;
  }

  const fieldComponent = FIELD_COMPONENTS.get(field.component as string);

  const { onChange, getValue } = createFieldController({
    field,
    editorContext,
    format: field.format ?? fieldComponent?.format,
    parse: field.parse ?? fieldComponent?.parse,
  });

  if (fieldComponent) {
    return (
      <fieldComponent.Component
        // Let's talk about this code
        // This branch of code is created to display single input and label that handles multiple inputs under the hood
        // To make this work, we had to skip usage of `Field` from `Final Form` because it requires a single field object with single name
        // Moreover, since we don't use `Field` anymore we have to pretend that it still exists to make fields works as it was there.
        // In the future, this code should become a part of new component (ex. FieldWrapper)
        // and new controller should be introduced (ex. fieldWrapperController) to have single source of truth about behaviour of responsive field.
        input={{
          value: getValue(),
          onChange,
        }}
        // MetaFieldWrapper accesses `error` property of this object, it's needed to prevent runtime error
        meta={{}}
        tinaForm={form}
        form={form.finalForm}
        field={field}
        noWrap={noWrap}
        isLabelHidden={isLabelHidden}
      />
    );
  }

  if (typeof field.component !== "string" && field.component !== null) {
    console.log("not a string");

    return (
      <field.component
        input={{
          value: getValue(),
          onChange,
        }}
        meta={{}}
        tinaForm={form}
        form={form.finalForm}
        field={field}
        noWrap={noWrap}
        isLabelHidden={isLabelHidden}
      />
    );
  }

  return (
    <FieldMetaWrapper
      input={{
        value: getValue(),
        onChange,
      }}
      field={field}
      layout="column"
    >
      <Typography>Unrecognized field type</Typography>
    </FieldMetaWrapper>
  );
}

export interface FieldsBuilderProps {
  form: Form;
  fields: InternalField[];
}

export const FieldsBuilder = memo(({ form, fields }: FieldsBuilderProps) => {
  const editorContext = useEditorContext();
  const panelContext = useContext(PanelContext);

  const { grouped, ungrouped, groupsDefinitions } = useMemo(() => {
    const grouped = new Map<string, InternalField[]>();
    const ungrouped: InternalField[] = [];
    const groupsDefinitions = new Map<string, GroupDefinition>();

    fields.forEach((field) => {
      if (!shouldFieldBeDisplayed(field)) {
        return;
      }

      if (field.group) {
        let list = grouped.get(field.group);

        if (list === undefined) {
          list = [];
          grouped.set(field.group, list);
        }

        list.push(field);

        const groupDefinition = (
          field.schemaProp as any
        ).definition.groups?.find((group: any) => group.key === field.group);

        if (groupDefinition && !groupsDefinitions.has(field.group)) {
          groupsDefinitions.set(field.group, groupDefinition);
        }
      } else {
        if (field.component === "identity") {
          return;
        }

        ungrouped.push(field);
      }
    });

    return { grouped, ungrouped, groupsDefinitions };
  }, [fields]);

  const horizontalLine = (
    <div
      css={css`
        height: 1px;
        margin-top: 4px;
        background-color: var(--eb-surface-hover, #f1f5f9);
      `}
    />
  );

  const identityField = fields.find((field) => field.component === "identity");

  // If nested panel is opened within the sidebar, we need to force rerender fields, but keep the panel open for better UX
  // to do that we also add breakpointIndex to the key of the each nested field
  const breakpointIndex = panelContext
    ? editorContext.breakpointIndex
    : undefined;

  return (
    <FieldsGroup>
      {identityField !== undefined && (
        <React.Fragment>
          <FieldBuilder field={identityField} form={form} />

          {horizontalLine}
        </React.Fragment>
      )}

      {Array.from(grouped.entries()).map(([groupName, groupFields]) => {
        const groupProps = groupsDefinitions.get(groupName);
        const DetailTag = groupProps?.collapsable ? "details" : "div";

        return (
          <div key={groupName}>
            <DetailTag open={!groupProps?.collapsed}>
              <summary>
                <FieldsGroupLabel>
                  {groupProps?.label || groupName}

                  {groupProps?.collapsable && <Icons.ChevronDown size={16} />}
                </FieldsGroupLabel>
              </summary>

              {groupFields.map((field, index, fields) => (
                <div
                  key={generateFieldKey(
                    field,
                    breakpointIndex ?? String(index)
                  )}
                  css={css`
                    margin-bottom: ${index === fields.length - 1 ? "8px" : 0};
                  `}
                >
                  <FieldBuilder
                    field={field}
                    form={form}
                    isLabelHidden={field.schemaProp.isLabelHidden}
                  />
                </div>
              ))}
            </DetailTag>

            {horizontalLine}
          </div>
        );
      })}

      {ungrouped.map((field, index, fields) => (
        <div
          key={generateFieldKey(field, breakpointIndex)}
          css={css`
            margin-bottom: ${index === fields.length - 1 ? "8px" : 0};
          `}
        >
          <FieldBuilder
            field={field}
            form={form}
            isLabelHidden={field.schemaProp.isLabelHidden}
          />
        </div>
      ))}

      {horizontalLine}
    </FieldsGroup>
  );
});

function generateFieldKey(
  field: InternalField,
  breakpointIndex: string | undefined
) {
  const key = `${toArray(field.name).join("_")}_${field.schemaProp.type}${
    breakpointIndex ? `_${breakpointIndex}` : ""
  }`;
  return key;
}

const FieldsGroupLabel = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;

  padding: 14px 16px 8px;

  ${Fonts.label};
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: var(--eb-text-muted, #64748b);
  user-select: none;
  transition: color 120ms ease;
`;

const FieldsGroup = styled.div`
  position: relative;
  display: block;
  width: 100%;
  padding: 0;
  white-space: nowrap;
  overflow-x: hidden;
  overflow-y: auto !important;

  summary {
    position: relative;
    &::marker {
      display: none;
      content: "";
    }

    svg {
      color: #94a3b8;
      transition: transform 150ms ease, color 150ms ease;
    }
  }

  details summary {
    cursor: pointer;

    &:hover ${FieldsGroupLabel} {
      color: var(--eb-text, #0f172a);
    }
  }

  details[open] summary {
    svg {
      transform: rotate(180deg);
    }
  }
`;

import React, { memo } from "react";
import styled from "styled-components";
import { InternalField } from "@lololabs/easyblocks-core/_internals";

import { useEditorContext } from "./EditorContext";
import { SidebarFooter } from "./SidebarFooter";
import { FieldsBuilder } from "./tinacms/form-builder";
import { StyleReset } from "./tinacms/styles";

const resetStyle = { height: "100%" };

interface InlineSettingsProps {
  fields: InternalField[];
}

export const InlineSettings = memo(({ fields }: InlineSettingsProps) => {
  const hasNoExtraFields = !(fields && fields.length);

  if (hasNoExtraFields) {
    return null;
  }

  return (
    <StyleReset style={resetStyle}>
      {/* IMPORTANT: This stop propagation fixes issues with toggle unclicking */}
      <SettingsContent fields={fields} />
    </StyleReset>
  );
});

interface SettingsContentProps {
  title?: string;
  fields: InternalField[];
}

function SettingsContent({ fields }: SettingsContentProps) {
  const { form, focussedField } = useEditorContext();

  return (
    <FormBody id="sidebar-panels-root">
      <Wrapper>
        <FieldsBuilder form={form} fields={fields} />
        <SidebarFooter paths={focussedField} />
      </Wrapper>
    </FormBody>
  );
}

const FormBody = styled.div`
  position: relative;
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  border-top: none;
  background-color: var(--eb-surface, #ffffff);
`;

const Wrapper = styled.div`
  display: block;
  margin: 0 auto;
  width: 100%;
  height: 100%;
  overflow-y: auto;

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-thumb {
    background-color: #cbd5e1;
    border-radius: 9999px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
    border-left: none;
  }
`;

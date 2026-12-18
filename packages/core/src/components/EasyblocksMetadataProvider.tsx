"use client";

import { createStitches } from "@stitches/core";
import React, { createContext, ReactNode, useContext, useRef } from "react";
import { easyblocksStitchesInstances } from "./ssr";
import { CompilationMetadata } from "../types";

const EasyblocksMetadataContext = createContext<
  (CompilationMetadata & { stitches: any }) | undefined
>(undefined);

type EasyblocksMetadataProviderProps = {
  children: ReactNode;
  meta: CompilationMetadata;
};

const EasyblocksMetadataProvider: React.FC<EasyblocksMetadataProviderProps> = ({
  meta,
  children,
}) => {
  // Let's load stitches instance
  if (easyblocksStitchesInstances.length === 0) {
    easyblocksStitchesInstances.push(createStitches({}));
  }

  const valueRef = useRef<(CompilationMetadata & { stitches: any }) | null>(
    null
  );
  const prevKeyRef = useRef<string | null>(null);

  const defs = meta?.vars?.definitions;
  const defKey = defs
    ? `${(defs.components || []).map((d) => d.id).join(",")}|${
        (defs.actions || []).length
      }|${(defs.links || []).length}|${(defs.textModifiers || []).length}`
    : "";
  const currentKey = `${meta?.vars?.locale ?? ""}:${
    meta?.vars?.devices?.length ?? 0
  }:${defKey}`;

  if (!valueRef.current || prevKeyRef.current !== currentKey) {
    prevKeyRef.current = currentKey;
    valueRef.current = {
      ...meta,
      stitches: easyblocksStitchesInstances[0],
    };
  }

  return (
    <EasyblocksMetadataContext.Provider value={valueRef.current}>
      {children}
    </EasyblocksMetadataContext.Provider>
  );
};

function useEasyblocksMetadata() {
  const context = useContext(EasyblocksMetadataContext);

  if (!context) {
    throw new Error(
      "useEasyblocksMetadata must be used within a EasyblocksMetadataProvider"
    );
  }

  return context;
}

export { EasyblocksMetadataProvider, useEasyblocksMetadata };

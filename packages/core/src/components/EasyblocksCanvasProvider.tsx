import React, {
  createContext,
  ReactNode,
  useContext,
  useState,
  useEffect,
  useRef,
  ComponentType,
} from "react";
import { EditorContextType } from "../_internals";
import {
  CompilationMetadata,
  CompiledShopstoryComponentConfig,
  FetchOutputResources,
} from "../types";

export type EasyblocksCanvasState = {
  meta: CompilationMetadata;
  compiled: CompiledShopstoryComponentConfig;
  externalData: FetchOutputResources;
  formValues: EditorContextType["form"]["values"];
  definitions: EditorContextType["definitions"];
  locale: EditorContextType["contextParams"]["locale"];
  locales: EditorContextType["locales"];
  isEditing: EditorContextType["isEditing"];
  devices: EditorContextType["devices"];
  focussedField: EditorContextType["focussedField"];
  components: Record<string, ComponentType<any>>;
  disableShortcuts: boolean;
};

export type EasyblocksCanvasBridgePayload = Omit<
  EasyblocksCanvasState,
  "components"
>;

export interface EasyblocksCanvasBridge {
  current: EasyblocksCanvasBridgePayload | null;
  listeners: Set<(payload: EasyblocksCanvasBridgePayload) => void>;
  subscribe: (
    fn: (payload: EasyblocksCanvasBridgePayload) => void
  ) => () => void;
  emit: (payload: EasyblocksCanvasBridgePayload) => void;
}

const EasyblocksCanvasContext = createContext<EasyblocksCanvasState | null>(
  null
);

type EasyblocksCanvasProviderProps = {
  children: ReactNode;
  components: Record<string, ComponentType<any>>;
};

const EasyblocksCanvasProvider: React.FC<EasyblocksCanvasProviderProps> = ({
  children,
  components,
}) => {
  const [state, setState] = useState<EasyblocksCanvasState | null>(null);
  const componentsRef = useRef(components);
  componentsRef.current = components;

  useEffect(() => {
    let unsubscribeBridge: (() => void) | null = null;

    try {
      const parentWindow =
        window.parent && window.parent !== window
          ? (window.parent as Window & {
              __easyblocksCanvasBridge?: EasyblocksCanvasBridge;
            })
          : null;
      const bridge = parentWindow?.__easyblocksCanvasBridge ?? null;
      if (bridge && typeof bridge.subscribe === "function") {
        unsubscribeBridge = bridge.subscribe((data) => {
          setState({
            ...data,
            components: componentsRef.current,
          });
        });
      }
    } catch {
      // Cross-origin parent fallback to postMessage
    }

    const handler = (event: MessageEvent) => {
      if (event.data && event.data.type === "@easyblocks/canvas-data") {
        const data =
          typeof event.data.data === "string"
            ? JSON.parse(event.data.data)
            : event.data.data;
        setState((prevState) => ({
          ...prevState,
          ...data,
          components: componentsRef.current,
        }));
      }
    };

    window.addEventListener("message", handler);
    return () => {
      if (unsubscribeBridge) {
        unsubscribeBridge();
      }
      window.removeEventListener("message", handler);
    };
  }, []);

  return (
    <EasyblocksCanvasContext.Provider value={state}>
      {children}
    </EasyblocksCanvasContext.Provider>
  );
};

const useEasyblocksCanvasContext = () => {
  return useContext(EasyblocksCanvasContext);
};

export { EasyblocksCanvasProvider, useEasyblocksCanvasContext };

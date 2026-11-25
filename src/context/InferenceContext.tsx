import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";
import { useInferenceWorker } from "../hooks/useInferenceWorker";
import type { ModeloId } from "../lib/inference/models";

type InferenceContextValue = ReturnType<typeof useInferenceWorker> & {
  modeloId: ModeloId;
  setModeloId: (value: ModeloId) => void;
  maxContext: number;
  setMaxContext: (value: number) => void;
  maxNewTokens: number;
  setMaxNewTokens: (value: number) => void;
};

const InferenceContext = createContext<InferenceContextValue | null>(null);

export function InferenceProvider({ children }: { children: ReactNode }) {
  const inference = useInferenceWorker();
  const [modeloId, setModeloId] = useState<ModeloId>("qwen");
  const [maxContext, setMaxContext] = useState(512);
  const [maxNewTokens, setMaxNewTokens] = useState(64);

  return (
    <InferenceContext.Provider
      value={{
        ...inference,
        modeloId,
        setModeloId,
        maxContext,
        setMaxContext,
        maxNewTokens,
        setMaxNewTokens,
      }}
    >
      {children}
    </InferenceContext.Provider>
  );
}

export function useInference() {
  const context = useContext(InferenceContext);

  if (!context) {
    throw new Error(
      "useInference deve ser usado dentro de InferenceProvider."
    );
  }

  return context;
}
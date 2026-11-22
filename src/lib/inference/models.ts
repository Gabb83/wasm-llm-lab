export type ModeloId = "qwen" | "smollm";

export type ModeloConfig = {
  id: ModeloId;
  rotulo: string;
  /** Pasta dentro de /public (servida pelo Vite na raiz do site). */
  baseUrl: string;
  /** Arquivo .onnx dentro de `${baseUrl}/`. */
  arquivoOnnx: string;
};

export const MODELOS: Record<ModeloId, ModeloConfig> = {
  qwen: {
    id: "qwen",
    rotulo: "Qwen2.5-0.5B-Instruct",
    baseUrl: "/models/qwen2.5-0.5b-int8",
    arquivoOnnx: "model_int8.onnx",
  },
  smollm: {
    id: "smollm",
    rotulo: "SmolLM2-360M-Instruct",
    baseUrl: "/models/smollm2-360m-int8",
    arquivoOnnx: "model_int8.onnx",
  },
};
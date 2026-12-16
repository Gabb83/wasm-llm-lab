export type ModeloId = "qwen" | "qwen-f16" | "qwen-q4" | "qwen-q4f16" | "smollm";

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
    rotulo: "Qwen2.5-0.5B-Instruct (INT8/Q8)",
    baseUrl: "/models/qwen2.5-0.5b-int8",
    arquivoOnnx: "model_int8.onnx",
  },
  "qwen-f16": {
    id: "qwen-f16",
    rotulo: "Qwen2.5-0.5B-Instruct (F16)",
    baseUrl: "/models/qwen2.5-0.5b-f16",
    arquivoOnnx: "model_fp16.onnx",
  },
  "qwen-q4": {
    id: "qwen-q4",
    rotulo: "Qwen2.5-0.5B-Instruct (INT4/Q4)",
    baseUrl: "/models/qwen2.5-0.5b-q4",
    arquivoOnnx: "model_q4.onnx",
  },
  "qwen-q4f16": {
    id: "qwen-q4f16",
    rotulo: "Qwen2.5-0.5B-Instruct (INT4/Q4-F16)",
    baseUrl: "/models/qwen2.5-0.5b-q4f16",
    arquivoOnnx: "model_q4f16.onnx",
  },
  smollm: {
    id: "smollm",
    rotulo: "SmolLM2-360M-Instruct",
    baseUrl: "/models/smollm2-360m-int8",
    arquivoOnnx: "model_int8.onnx",
  },
};
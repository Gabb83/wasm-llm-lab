import type { ModeloConfig } from "./models";

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

export type MemorySnapshot = {
  /** performance.memory.usedJSHeapSize (Chrome) – heap JS do próprio worker */
  jsHeapUsed: number | null;
  /** performance.memory.totalJSHeapSize (Chrome) */
  jsHeapTotal: number | null;
  /** WebAssembly.Memory.buffer.byteLength da memória linear do ORT */
  wasmBytes: number | null;
};

export type GenerationParams = {
  messages: ChatMessage[];
  /** Máximo de tokens novos a gerar. */
  maxNewTokens: number;
  /** Janela de contexto (prompt + geração). Histórico antigo é descartado se não couber. */
  maxContext: number;
  /** Se false, ignora o token de fim (comprimento fixo – útil nos experimentos). */
  stopAtEos: boolean;
};

export type GenerationMetrics = {
  promptTokens: number;
  generatedTokens: number;
  tokenizeMs: number;
  /** Do início da inferência (após tokenizar) até o 1º token. */
  ttftMs: number;
  /** Do início da inferência até o último token. */
  totalMs: number;
  /** generatedTokens / totalMs (definição da Tabela 5). */
  tokensPerSecond: number;
  /** Só a fase de decodificação (exclui o prefill). */
  decodeTokensPerSecond: number;
  /** Tempo de cada passo (prefill por chunk + 1 por token gerado), em ms. */
  perTokenMs: number[];
  prefillChunk: number;
  stoppedBy: "eos" | "max_tokens" | "cancelled";
  memoryStart: MemorySnapshot;
  memoryAfterFirstToken: MemorySnapshot;
  memoryEnd: MemorySnapshot;
};

export type RuntimeInfo = {
  numThreads: number;
  simd: boolean | string;
  crossOriginIsolated: boolean;
  inputNames: string[];
  outputNames: string[];
  numLayers: number;
  kvHeads: number;
  headDim: number;
};

export type ToWorker =
  | { type: "load"; model: ModeloConfig }
  | { type: "generate"; requestId: number; params: GenerationParams }
  | { type: "cancel"; requestId?: number }
  | { type: "unload" };

export type FromWorker =
  | { type: "progress"; loaded: number; total: number }
  | { type: "loaded"; info: RuntimeInfo; loadMs: number }
  | { type: "unloaded" }
  | { type: "token"; requestId: number; text: string }
  | { type: "done"; requestId: number; text: string; metrics: GenerationMetrics }
  | { type: "error"; requestId?: number; message: string };
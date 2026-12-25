import type { ModeloConfig } from "./models";
import type { ScenarioId } from "../experiments/protocol";

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

export interface MemorySnapshot {
  timestampMs: number;
  jsHeapUsed: number;
  jsHeapTotal: number;
  jsHeapLimit: number;
  wasmAllocatedBytes: number;
  wasmPeakBytes: number;
  wasmGrowthCount: number;
  wasmGrowthDeltaBytes: number;
  wasmAvailable: boolean;
};

export interface GenerationParams {
  messages: ChatMessage[];
  maxNewTokens: number;
  maxContext: number;
  stopAtEos: boolean;
  sampleMemoryEveryTokens?: number;
  scenarioId: ScenarioId;
  runIndex?: number;
  isWarmup?: boolean;
};

export interface GenerationMetrics {
  totalMs: number;
  prefillMs: number;
  decodeMs: number;
  tokensGenerated: number;
  prefillTokensPerSecond: number;
  decodeTokensPerSecond: number;
  perTokenMs: number[];
  perTokenPercentiles: { p50: number; p95: number; p99: number };
  kvCacheApproxBytes: number;
  memoryTimeline?: MemorySnapshot[];
  memoryStart: MemorySnapshot;
  memoryEnd: MemorySnapshot;
  scenarioId: ScenarioId;
  runIndex: number;
  isWarmup: boolean;
  modelId: string;
  numThreads: number;
  simd: boolean;
  crossOriginIsolated: boolean;
  timestampStart: number;
  timestampEnd: number;
  promptTokens: number;
  tokenizeMs: number;
  ttftMs: number;
  prefillChunk: number;
  stoppedBy: "eos" | "max_tokens" | "cancelled";
}

export interface RuntimeInfo {
  numThreads: number;
  simd: boolean;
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

const DEFAULT_BYTES_PER_ELEMENT = 4; // float32 default
const KV_TENSOR_PAIRS = 2; // key + value

export function estimateKvCacheBytes(params: {
  numLayers: number;
  kvHeads: number;
  headDim: number;
  seqLen: number;
  bytesPerElement?: number;
}): number {
  const bytesPerElement = params.bytesPerElement ?? DEFAULT_BYTES_PER_ELEMENT;
  return (
    KV_TENSOR_PAIRS *
    params.numLayers *
    params.kvHeads *
    params.headDim *
    params.seqLen *
    bytesPerElement
  );
}
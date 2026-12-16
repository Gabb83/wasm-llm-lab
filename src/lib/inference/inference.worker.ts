/// <reference lib="webworker" />
import { bytesMemoriaWasm } from "./wasmMemoryProbe"; // precisa vir ANTES do ORT
import * as ort from "onnxruntime-web/wasm";
import wasmUrl from "onnxruntime-web/ort-wasm-simd-threaded.wasm?url";
import { Tokenizer } from "@huggingface/tokenizers";
import type {
  ChatMessage,
  FromWorker,
  GenerationMetrics,
  GenerationParams,
  MemorySnapshot,
  RuntimeInfo,
  ToWorker,
} from "./protocol";

// ---------------------------------------------------------------------------
// Parâmetros FIXOS do experimento (devem ser iguais em todos os cenários)
// ---------------------------------------------------------------------------
const NUM_THREADS = Math.min(2, navigator.hardwareConcurrency || 1); // Celeron: 2 núcleos
const SIMD = true;
/**
 * O modelo devolve logits de TODAS as posições da entrada: [1, seq, vocab].
 * Com vocab ~152k, um prompt de 2.048 tokens geraria ~1,2 GB só de logits.
 * Por isso o prefill é feito em blocos. Esse valor é um parâmetro do experimento
 * e deve ser reportado na metodologia.
 */
const PREFILL_CHUNK = 128;
const SYSTEM_PROMPT = "Você é um assistente prestativo. Responda em português.";

ort.env.wasm.wasmPaths = { wasm: wasmUrl };
ort.env.wasm.numThreads = NUM_THREADS;
ort.env.wasm.simd = SIMD;

// ---------------------------------------------------------------------------
// Estado
// ---------------------------------------------------------------------------
let session: ort.InferenceSession | null = null;
let tokenizer: Tokenizer | null = null;
let eosId = -1;
let numLayers = 0;
let kvHeads = 0;
let headDim = 0;
let pastNames: string[] = []; // nomes das entradas past_key_values.*
let usaPositionIds = false;
let cancelarAtual = false;
let requestAtivo: number | null = null;

const enviar = (msg: FromWorker) => self.postMessage(msg);

function snapshotMemoria(): MemorySnapshot {
  const perf = performance as Performance & {
    memory?: { usedJSHeapSize: number; totalJSHeapSize: number };
  };
  return {
    jsHeapUsed: perf.memory?.usedJSHeapSize ?? null,
    jsHeapTotal: perf.memory?.totalJSHeapSize ?? null,
    wasmBytes: bytesMemoriaWasm(),
  };
}

// ---------------------------------------------------------------------------
// Carregamento
// ---------------------------------------------------------------------------
async function baixarComProgresso(url: string): Promise<Uint8Array> {
  const resp = await fetch(url);
  if (!resp.ok || !resp.body) {
    throw new Error(`Falha ao baixar ${url} (HTTP ${resp.status}). O arquivo está em public/models/?`);
  }
  const total = Number(resp.headers.get("Content-Length") ?? 0);
  const tipo = resp.headers.get("Content-Type") ?? "";
  if (tipo.includes("text/html")) {
    throw new Error(`${url} devolveu HTML (arquivo não encontrado). Confira a pasta public/models/.`);
  }

  const reader = resp.body.getReader();
  const pedacos: Uint8Array[] = [];
  let carregado = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    pedacos.push(value);
    carregado += value.length;
    enviar({ type: "progress", loaded: carregado, total });
  }
  const buffer = new Uint8Array(carregado);
  let offset = 0;
  for (const p of pedacos) {
    buffer.set(p, offset);
    offset += p.length;
  }
  return buffer;
}

async function carregar(baseUrl: string, arquivoOnnx: string) {
  const inicio = performance.now();

  const [tokJson, tokCfg, cfg] = await Promise.all([
    fetch(`${baseUrl}/tokenizer.json`).then((r) => r.json()),
    fetch(`${baseUrl}/tokenizer_config.json`).then((r) => r.json()),
    fetch(`${baseUrl}/config.json`).then((r) => r.json()),
  ]);
  tokenizer = new Tokenizer(tokJson, tokCfg);
  eosId = tokenizer.token_to_id("<|im_end|>") ?? cfg.eos_token_id;

  numLayers = cfg.num_hidden_layers;
  kvHeads = cfg.num_key_value_heads ?? cfg.num_attention_heads;
  headDim = cfg.head_dim ?? cfg.hidden_size / cfg.num_attention_heads;

  const bytesModelo = await baixarComProgresso(`${baseUrl}/${arquivoOnnx}`);
  session = await ort.InferenceSession.create(bytesModelo, {
    executionProviders: ["wasm"],
    graphOptimizationLevel: "all",
  });

  pastNames = session.inputNames.filter((n) => n.startsWith("past_key_values"));
  usaPositionIds = session.inputNames.includes("position_ids");

  const info: RuntimeInfo = {
    numThreads: ort.env.wasm.numThreads ?? 0,
    simd: ort.env.wasm.simd ?? false,
    crossOriginIsolated: self.crossOriginIsolated,
    inputNames: [...session.inputNames],
    outputNames: [...session.outputNames],
    numLayers,
    kvHeads,
    headDim,
  };
  enviar({ type: "loaded", info, loadMs: performance.now() - inicio });
}

async function descarregar() {
  cancelarAtual = true;
  const sess = session;
  session = null;
  tokenizer = null;
  eosId = -1;
  numLayers = 0;
  kvHeads = 0;
  headDim = 0;
  pastNames = [];
  usaPositionIds = false;
  if (sess) {
    await sess.release();
  }
  enviar({ type: "unloaded" });
}

// ---------------------------------------------------------------------------
// Prompt (ChatML – formato do Qwen2.5 e do SmolLM2)
// ---------------------------------------------------------------------------
function formatarChatML(msgs: ChatMessage[]): string {
  let s = "";
  for (const m of msgs) s += `<|im_start|>${m.role}\n${m.content}<|im_end|>\n`;
  return s + "<|im_start|>assistant\n";
}

function montarPrompt(historico: ChatMessage[], orcamento: number): number[] {
  if (!tokenizer) throw new Error("Tokenizer não carregado.");
  const sistema: ChatMessage = { role: "system", content: SYSTEM_PROMPT };
  let msgs = historico.filter((m) => m.role !== "system");

  // Descarta as mensagens mais antigas até caber na janela de contexto.
  for (;;) {
    const ids = tokenizer.encode(formatarChatML([sistema, ...msgs]), { add_special_tokens: false }).ids;
    if (ids.length <= orcamento) return ids;
    if (msgs.length <= 1) {
      throw new Error(
        `A mensagem tem ${ids.length} tokens e não cabe na janela de contexto (${orcamento} para o prompt).`,
      );
    }
    msgs = msgs.slice(1);
  }
}

// ---------------------------------------------------------------------------
// Forward pass + KV cache
// ---------------------------------------------------------------------------
type Past = Record<string, ort.Tensor>;

function pastVazio(): Past {
  const past: Past = {};
  for (const nome of pastNames) {
    past[nome] = new ort.Tensor("float32", new Float32Array(0), [1, kvHeads, 0, headDim]);
  }
  return past;
}

/** Roda o modelo em `ids` (posições pos..pos+n) e devolve o argmax do último token + novo KV cache. */
async function forward(ids: number[], pos: number, past: Past): Promise<{ next: number; past: Past }> {
  if (!session) throw new Error("Modelo não carregado.");
  const n = ids.length;
  const total = pos + n;

  const feeds: Record<string, ort.Tensor> = {
    input_ids: new ort.Tensor("int64", BigInt64Array.from(ids, (v) => BigInt(v)), [1, n]),
    attention_mask: new ort.Tensor("int64", new BigInt64Array(total).fill(1n), [1, total]),
    ...past,
  };
  if (usaPositionIds) {
    feeds.position_ids = new ort.Tensor(
      "int64",
      BigInt64Array.from({ length: n }, (_, i) => BigInt(pos + i)),
      [1, n],
    );
  }

  const out = await session.run(feeds);

  // Argmax (greedy) => determinístico, bom para comparar cenários.
  const logits = out.logits.data as Float32Array;
  const vocab = out.logits.dims[2];
  const off = (n - 1) * vocab;
  let next = 0;
  let melhor = -Infinity;
  for (let v = 0; v < vocab; v++) {
    const x = logits[off + v];
    if (x > melhor) {
      melhor = x;
      next = v;
    }
  }

  // present.X  ->  past_key_values.X da próxima chamada
  const novoPast: Past = {};
  for (const nome of Object.keys(out)) {
    if (nome.startsWith("present")) novoPast[nome.replace("present", "past_key_values")] = out[nome];
  }
  return { next, past: novoPast };
}

function liberarPast(past: Past) {
  for (const tensor of Object.values(past)) {
    tensor.dispose?.();
  }
}

// ---------------------------------------------------------------------------
// Geração
// ---------------------------------------------------------------------------
async function gerar(requestId: number, params: GenerationParams) {
  if (!session || !tokenizer) throw new Error("Carregue o modelo antes de gerar.");

  cancelarAtual = false;
  requestAtivo = requestId;

  const memoryStart = snapshotMemoria();

  const tTok = performance.now();
  const orcamento = Math.max(1, params.maxContext - params.maxNewTokens);
  const prompt = montarPrompt(params.messages, orcamento);
  const tokenizeMs = performance.now() - tTok;

  const perTokenMs: number[] = [];
  const gerados: number[] = [];
  let memoryAfterFirstToken = memoryStart;
  let stoppedBy: "eos" | "max_tokens" | "cancelled" = "max_tokens";

  const t0 = performance.now();
  let ttftMs = 0;
  let past = pastVazio();
  let pos = 0;
  let proximo = -1;

  try {
    // 1) Prefill em blocos
    for (let i = 0; i < prompt.length; i += PREFILL_CHUNK) {
      if (cancelarAtual) {
        stoppedBy = "cancelled";
        break;
      }
      const bloco = prompt.slice(i, i + PREFILL_CHUNK);
      const tp = performance.now();
      const r = await forward(bloco, pos, past);
      perTokenMs.push(performance.now() - tp);
      pos += bloco.length;
      past = r.past;
      proximo = r.next;
      if (cancelarAtual) {
        stoppedBy = "cancelled";
        break;
      }
    }

    // 2) Decodificação token a token
    if (stoppedBy !== "cancelled") {
      for (let step = 0; step < params.maxNewTokens; step++) {
        if (cancelarAtual) {
          stoppedBy = "cancelled";
          break;
        }
        if (step === 0) {
          ttftMs = performance.now() - t0;
          memoryAfterFirstToken = snapshotMemoria();
        }
        if (params.stopAtEos && proximo === eosId) {
          stoppedBy = "eos";
          break;
        }
        gerados.push(proximo);
        enviar({ type: "token", requestId, text: tokenizer.decode(gerados, { skip_special_tokens: true }) });

        if (step === params.maxNewTokens - 1) break;
        if (cancelarAtual) {
          stoppedBy = "cancelled";
          break;
        }
        const tp = performance.now();
        const r = await forward([proximo], pos, past);
        perTokenMs.push(performance.now() - tp);
        pos += 1;
        past = r.past; // o KV cache anterior vira lixo => alvo do GC
        proximo = r.next;
      }
    }
  } finally {
    liberarPast(past);
    if (requestAtivo === requestId) {
      requestAtivo = null;
    }
  }

  const totalMs = performance.now() - t0;
  const decodeMs = Math.max(totalMs - ttftMs, 1e-6);

  const metrics: GenerationMetrics = {
    promptTokens: prompt.length,
    generatedTokens: gerados.length,
    tokenizeMs,
    ttftMs,
    totalMs,
    tokensPerSecond: gerados.length / (totalMs / 1000),
    decodeTokensPerSecond: Math.max(gerados.length - 1, 0) / (decodeMs / 1000),
    perTokenMs,
    prefillChunk: PREFILL_CHUNK,
    stoppedBy,
    memoryStart,
    memoryAfterFirstToken,
    memoryEnd: snapshotMemoria(),
  };
  enviar({
    type: "done",
    requestId,
    text: tokenizer.decode(gerados, { skip_special_tokens: true }),
    metrics,
  });
}

// ---------------------------------------------------------------------------
// Mensagens
// ---------------------------------------------------------------------------
self.onmessage = async (ev: MessageEvent<ToWorker>) => {
  const msg = ev.data;
  try {
    if (msg.type === "cancel") {
      if (msg.requestId === undefined || msg.requestId === requestAtivo) {
        cancelarAtual = true;
      }
      return;
    }
    if (msg.type === "unload") {
      await descarregar();
      return;
    }
    if (msg.type === "load") {
      await carregar(msg.model.baseUrl, msg.model.arquivoOnnx);
    } else if (msg.type === "generate") {
      await gerar(msg.requestId, msg.params);
    }
  } catch (e) {
    enviar({
      type: "error",
      requestId: msg.type === "generate" ? msg.requestId : undefined,
      message: e instanceof Error ? e.message : String(e),
    });
  }
};
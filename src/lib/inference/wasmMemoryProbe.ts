// IMPORTAR ESTE ARQUIVO ANTES DO onnxruntime-web.
//
// O objeto WebAssembly.Memory pertence ao módulo interno do ORT e não é exposto.
// Para medir a "memória linear do WASM" (Tabela 5), interceptamos o construtor
// e guardamos as instâncias criadas neste worker.

const instancias: WebAssembly.Memory[] = [];
const Original = WebAssembly.Memory;

const Interceptado = new Proxy(Original, {
  construct(alvo, args, novoAlvo) {
    const memoria = Reflect.construct(alvo, args, novoAlvo) as WebAssembly.Memory;
    instancias.push(memoria);
    return memoria;
  },
});

(WebAssembly as unknown as { Memory: unknown }).Memory = Interceptado;

/** Maior memória linear criada (em bytes) ou null se nenhuma foi capturada. */
export function bytesMemoriaWasm(): number | null {
  if (instancias.length === 0) return null;
  return Math.max(...instancias.map((m) => m.buffer.byteLength));
}
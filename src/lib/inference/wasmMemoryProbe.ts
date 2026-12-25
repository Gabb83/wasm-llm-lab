// IMPORT THIS FILE BEFORE onnxruntime-web.
//
// WebAssembly.Memory belongs to ORT's internal module and is not exposed.
// To measure WASM linear memory (Table 5), we intercept the constructor and
// prototype.grow while tracking active instances without leaking references.

export interface WasmMemoryStats {
  currentBytes: number;
  peakBytes: number;
  growthCount: number;
  growthDeltaBytes: number;
  instanceCount: number;
  available: boolean;
}

const INSTANCES = new Set<WebAssembly.Memory>();
const ORIGINAL_MEMORY = WebAssembly.Memory;
const ORIGINAL_GROW = ORIGINAL_MEMORY.prototype.grow;

let peakBytes = 0;
let growthCount = 0;
let growthDeltaBytes = 0;

function recordCurrentSize(): number {
  let total = 0;
  for (const memory of INSTANCES) {
    total += memory.buffer.byteLength;
  }
  if (total > peakBytes) {
    peakBytes = total;
  }
  return total;
}

ORIGINAL_MEMORY.prototype.grow = function grow(delta: number): number {
  const before = this.buffer.byteLength;
  const result = ORIGINAL_GROW.call(this, delta);
  const after = this.buffer.byteLength;
  const diff = Math.max(0, after - before);

  growthCount += 1;
  growthDeltaBytes += diff;
  recordCurrentSize();

  return result;
};

const INTERCEPTED_MEMORY = new Proxy(ORIGINAL_MEMORY, {
  construct(target, args, newTarget) {
    const memory = Reflect.construct(target, args, newTarget) as WebAssembly.Memory;
    INSTANCES.add(memory);
    recordCurrentSize();
    return memory;
  },
});

(WebAssembly as unknown as { Memory: unknown }).Memory = INTERCEPTED_MEMORY;

export function getWasmMemoryStats(): WasmMemoryStats {
  const currentBytes = recordCurrentSize();
  return {
    currentBytes,
    peakBytes,
    growthCount,
    growthDeltaBytes,
    instanceCount: INSTANCES.size,
    available: INSTANCES.size > 0,
  };
}

export function resetWasmMemoryStats(): void {
  growthCount = 0;
  growthDeltaBytes = 0;
  peakBytes = recordCurrentSize();
}

/** Largest linear memory instance currently tracked (in bytes), or null if none. */
export function getWasmMemoryBytes(): number | null {
  if (INSTANCES.size === 0) return null;
  return Math.max(...Array.from(INSTANCES, (m) => m.buffer.byteLength));
}
import type { RuntimeInfo } from "../../../lib/inference/protocol";

interface EnvironmentInfoSectionProps {
  info: RuntimeInfo | null;
  loadTimeMs: number | null;
}

function formatSimd(simd: RuntimeInfo["simd"]): string {
  if (typeof simd === "boolean") {
    return simd ? "Ativo" : "Inativo";
  }
  return simd;
}

export function EnvironmentInfoSection({
  info, loadTimeMs,
}: EnvironmentInfoSectionProps) {
  const metrics = info
    ? [
        { label: "Threads", value: info.numThreads },
        { label: "SIMD", value: formatSimd(info.simd) },
        { label: "Camadas", value: info.numLayers },
        { label: "KV heads", value: info.kvHeads },
        { label: "Head dimension", value: info.headDim },
        {
          label: "Tempo de carregamento",
          value: loadTimeMs == null ? "—" : `${(loadTimeMs / 1000).toFixed(2)} s`,
        },
      ]
    : [];

  return (
    <section className="rounded-2xl border border-line bg-surface p-6 shadow-xs">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-line-strong text-xs font-bold text-surface">
            02
          </span>
          <h2 className="font-semibold text-ink">Informações do ambiente</h2>
        </div>

        <span className="text-xs text-ink-muted">Dados técnicos do runtime</span>
      </div>

      {info ? (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-6">
          {metrics.map(({ label, value }) => (
            <div
              key={label}
              className="rounded-xl border border-line bg-canvas p-2"
            >
              <span className="text-xs font-bold text-ink">{label}</span>
              <p className="mt-2 wrap-break-word text-sm font-semibold text-ink-muted">
                {value}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-line bg-canvas p-8 text-center">
          <p className="text-sm text-ink-muted">
            As informações técnicas serão exibidas após o carregamento de um modelo.
          </p>
        </div>
      )}

      {info && !info.crossOriginIsolated && (
        <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-800">
          O isolamento de origem não está ativo. O runtime pode executar com apenas uma thread.
        </p>
      )}
    </section>
  );
}
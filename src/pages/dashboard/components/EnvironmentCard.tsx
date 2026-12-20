interface EnvironmentCardProps {
  browser: string;
  modelLabel: string;
  isCrossOriginIsolated: boolean;
}

export function EnvironmentCard({
  browser, modelLabel, isCrossOriginIsolated,
}: EnvironmentCardProps) {
  const rows = [
    { label: "Navegador", value: browser },
    { label: "Backend previsto", value: "WebAssembly · CPU" },
    { label: "Modelo selecionado", value: modelLabel },
  ];

  return (
    <article className="rounded-2xl border border-line bg-surface p-5 shadow-xs sm:p-6">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-subtle text-ink">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <path d="M7 8h10M7 12h4m-4 4h7" />
          </svg>
        </div>
        <div>
          <h2 className="font-semibold text-ink">Ambiente de execução</h2>
          <p className="mt-1 text-xs text-ink-muted">Informações técnicas do navegador.</p>
        </div>
      </div>

      <div className="divide-y divide-line/60">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-4 py-4">
            <span className="text-sm text-ink-muted">{row.label}</span>
            <span className="text-right text-sm font-semibold text-ink">{row.value}</span>
          </div>
        ))}

        <div className="flex items-center justify-between gap-4 py-4">
          <span className="text-sm text-ink-muted">Isolamento de origem</span>
          <span
            className={`inline-flex items-center gap-2 text-sm font-semibold ${
              isCrossOriginIsolated ? "text-neon-ink" : "text-amber-700"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isCrossOriginIsolated
                  ? "bg-neon shadow-[0_0_6px_var(--color-neon-bright)]"
                  : "bg-amber-500"
              }`}
            />
            {isCrossOriginIsolated ? "Ativado" : "Desativado"}
          </span>
        </div>
      </div>

      {!isCrossOriginIsolated && (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex gap-3">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5 shrink-0 text-amber-600">
              <path d="M12 3 2.8 19h18.4L12 3Z" />
              <path d="M12 9v4m0 3h.01" />
            </svg>
            <p className="text-xs leading-relaxed text-amber-800">
              O isolamento de origem não está ativo. Alguns recursos de execução multithread podem ficar indisponíveis.
            </p>
          </div>
        </div>
      )}
    </article>
  );
}
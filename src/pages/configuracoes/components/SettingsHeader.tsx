export function SettingsHeader() {
  return (
    <header className="flex items-center gap-4">
      <div
        aria-hidden="true"
        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-line-strong bg-line-strong text-2xl text-neon"
      >
        ⚙
      </div>
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-neon-ink">
          Ambiente
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-ink">
          Configurações
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Configure o modelo de linguagem e os parâmetros utilizados nas inferências locais.
        </p>
      </div>
    </header>
  );
}
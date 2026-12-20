import { Link } from "react-router-dom";

export function DashboardHeader() {
  return (
    <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
      <div>
        <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-neon-ink">
          <span className="h-1.5 w-1.5 rounded-full bg-neon shadow-[0_0_6px_var(--color-neon-bright)]" />
          Ambiente experimental
        </span>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">
          Dashboard
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
          Acompanhe o ambiente de inferência local e visualize as principais informações do sistema.
        </p>
      </div>

      <Link
        to="/laboratorio"
        className="group inline-flex items-center justify-center gap-3 rounded-xl border border-line-strong bg-line-strong px-5 py-3 text-sm font-semibold text-surface shadow-sm transition hover:-translate-y-0.5 hover:bg-ink hover:shadow-md"
      >
        Acessar laboratório
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 text-neon transition-transform group-hover:translate-x-0.5">
          <path d="M5 12h14m-6-6 6 6-6 6" />
        </svg>
      </Link>
    </header>
  );
}
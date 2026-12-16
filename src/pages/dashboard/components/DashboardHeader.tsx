import { Link } from "react-router-dom";

export function DashboardHeader() {
  return (
    <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
      <div>
        <span className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">
          Ambiente experimental
        </span>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-800">
          Dashboard
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500">
          Acompanhe o ambiente de inferência local e visualize as principais informações do sistema.
        </p>
      </div>

      <Link
        to="/laboratorio"
        className="inline-flex items-center justify-center gap-3 rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-200/60 transition hover:-translate-y-0.5 hover:shadow-lg"
      >
        Acessar laboratório
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
          <path d="M5 12h14m-6-6 6 6-6 6" />
        </svg>
      </Link>
    </header>
  );
}
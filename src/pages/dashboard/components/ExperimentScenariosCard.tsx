import { Link } from "react-router-dom";
import type { ExperimentScenario } from "../../../utils/dashboardHelpers";

interface ExperimentScenariosCardProps {
  scenarios: ExperimentScenario[];
}

export function ExperimentScenariosCard({ scenarios }: ExperimentScenariosCardProps) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
              <path d="M4 19V5m0 14h17" />
              <path d="m7 15 4-4 3 2 5-6" />
            </svg>
          </div>
          <div>
            <h2 className="font-semibold text-slate-800">Cenários experimentais previstos</h2>
            <p className="mt-1 text-xs text-slate-500">Matriz 2 × 2 definida no protocolo da pesquisa.</p>
          </div>
        </div>

        <Link
          to="/experimentos"
          className="text-xs font-semibold text-indigo-600 transition hover:text-indigo-800"
        >
          Ver experimentos →
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {scenarios.map((scenario) => (
          <div
            key={scenario.id}
            className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-indigo-200 hover:bg-indigo-50/40"
          >
            <span className="inline-flex rounded-lg bg-indigo-100 px-2.5 py-1 text-xs font-bold text-indigo-700">
              {scenario.id}
            </span>
            <h3 className="mt-4 text-lg font-bold text-slate-800">{scenario.tokens}</h3>
            <p className="mt-1 text-xs text-slate-500">Intervalo: {scenario.interval}</p>
          </div>
        ))}
      </div>
    </article>
  );
}
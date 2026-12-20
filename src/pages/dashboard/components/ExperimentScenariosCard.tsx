import { Link } from "react-router-dom";
import type { ExperimentScenario } from "../../../utils/dashboardHelpers";

interface ExperimentScenariosCardProps {
  scenarios: ExperimentScenario[];
}

export function ExperimentScenariosCard({ scenarios }: ExperimentScenariosCardProps) {
  return (
    <article className="rounded-2xl border border-line bg-surface p-5 shadow-xs sm:p-6">
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-subtle text-ink">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
              <path d="M4 19V5m0 14h17" />
              <path d="m7 15 4-4 3 2 5-6" />
            </svg>
          </div>
          <div>
            <h2 className="font-semibold text-ink">Cenários experimentais previstos</h2>
            <p className="mt-1 text-xs text-ink-muted">Matriz 2 × 2 definida no protocolo da pesquisa.</p>
          </div>
        </div>

        <Link
          to="/experimentos"
          className="text-xs font-semibold text-neon-ink transition hover:text-ink"
        >
          Ver experimentos →
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {scenarios.map((scenario) => (
          <div
            key={scenario.id}
            className="rounded-xl border border-line bg-canvas p-4 transition hover:border-line-strong hover:bg-subtle/70"
          >
            <span className="inline-flex rounded-lg bg-line-strong px-2.5 py-1 text-xs font-bold text-surface">
              {scenario.id}
            </span>
            <h3 className="mt-4 text-lg font-bold text-ink">{scenario.tokens}</h3>
            <p className="mt-1 text-xs text-ink-muted">Intervalo: {scenario.interval}</p>
          </div>
        ))}
      </div>
    </article>
  );
}
import { useState } from "react";
import { Link } from "react-router-dom";
import { useInference } from "../../context/InferenceContext";
import { MODELOS } from "../../lib/inference/models";
import {
  DEFAULT_EXPERIMENT_PROMPTS,
  EXPERIMENT_MATRIX,
  type ScenarioId,
} from "../../lib/experiments/protocol";

export function Experimento() {
  const { estado, modeloId, maxNewTokens } = useInference();
  const [selectedId, setSelectedId] = useState<ScenarioId>("C1");
  const [warmupRuns, setWarmupRuns] = useState(1);
  const [measuredRuns, setMeasuredRuns] = useState(5);
  const [stopAtEos, setStopAtEos] = useState(false);

  const scenario = EXPERIMENT_MATRIX[selectedId];
  const isModelReady = estado === "pronto";
  const selectedModel = MODELOS[modeloId];

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
        <div>
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-neon-ink">
            <span className="h-2 w-2 rounded-full bg-neon" />
            Matriz fatorial 2 × 2
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
            Experimentos
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Etapa 1: seleção de cenário, pré-condições do runtime e parâmetros da bateria.
          </p>
        </div>

        <Link
          to="/configuracoes"
          className="rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-medium text-ink transition hover:border-line-strong"
        >
          Modelo: {selectedModel.rotulo}
        </Link>
      </header>

      {!isModelReady && (
        <section
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4 text-sm"
        >
          <p className="text-ink-muted">
            Estado atual do runtime:{" "}
            <strong className="font-semibold text-ink">{estado}</strong>. Carregue o
            modelo em Configurações para habilitar a execução.
          </p>
          <Link
            to="/configuracoes"
            className="rounded-lg bg-ink px-3.5 py-2 text-xs font-semibold text-surface transition hover:opacity-90"
          >
            Ir para Configurações
          </Link>
        </section>
      )}

      <section aria-label="Cenários experimentais" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-muted">
            Cenários (C1–C4)
          </h2>
          <span className="text-xs text-ink-muted">
            Selecionado: <strong className="text-ink">{scenario.id}</strong> ·{" "}
            {scenario.maxContext} tokens · {scenario.intervalSec}s pós-inferência
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {(Object.keys(EXPERIMENT_MATRIX) as ScenarioId[]).map((id) => {
            const item = EXPERIMENT_MATRIX[id];
            const active = item.id === selectedId;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedId(item.id)}
                className={`rounded-2xl border p-4 text-left transition ${
                  active
                    ? "border-line-strong bg-neon-soft/60 ring-1 ring-neon"
                    : "border-line bg-surface hover:border-line-strong"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-ink px-2 py-0.5 text-xs font-bold text-surface">
                    {item.id}
                  </span>
                  <span className="text-xs font-medium text-neon-ink">
                    Freq. {item.frequencyLabel.toLowerCase()}
                  </span>
                </div>
                <p className="mt-3 text-lg font-bold text-ink">
                  {item.maxContext.toLocaleString("pt-BR")} tokens
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Intervalo: {item.intervalSec}s
                </p>
                <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                  {item.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-surface p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="space-y-1.5 text-sm">
            <span className="font-medium text-ink">Aquecimento (rodadas)</span>
            <input
              type="number"
              min={0}
              max={10}
              value={warmupRuns}
              onChange={(e) => setWarmupRuns(Math.max(0, Number(e.target.value) || 0))}
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-ink outline-none focus:border-line-strong"
            />
          </label>

          <label className="space-y-1.5 text-sm">
            <span className="font-medium text-ink">Rodadas medidas</span>
            <input
              type="number"
              min={1}
              max={100}
              value={measuredRuns}
              onChange={(e) => setMeasuredRuns(Math.max(1, Number(e.target.value) || 1))}
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-ink outline-none focus:border-line-strong"
            />
          </label>

          <label className="flex items-end pb-1">
            <span className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl border border-line bg-canvas px-3 py-2.5 text-sm text-ink">
              <input
                type="checkbox"
                checked={stopAtEos}
                onChange={(e) => setStopAtEos(e.target.checked)}
                className="h-4 w-4 accent-ink"
              />
              Parar no EOS (senão, tamanho fixo)
            </span>
          </label>

          <div className="flex flex-col justify-end">
            <button
              type="button"
              disabled={!isModelReady}
              className="rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-surface transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Preparar {scenario.id} ({maxNewTokens} tok)
            </button>
          </div>
        </div>

        <div className="mt-5 border-t border-line pt-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Prompts base previstos ({DEFAULT_EXPERIMENT_PROMPTS.length})
          </p>
          <ul className="mt-2 space-y-1.5 text-xs text-ink-muted">
            {DEFAULT_EXPERIMENT_PROMPTS.map((prompt, idx) => (
              <li key={prompt} className="rounded-lg bg-canvas px-3 py-2 text-ink">
                <span className="mr-2 font-mono text-ink-muted">#{idx + 1}</span>
                {prompt}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}

export default Experimento;
import { useMemo } from "react";
import { MODELOS } from "../../lib/inference/models";
import { useInference } from "../../context/InferenceContext";
import { DashboardHeader } from "./components/DashboardHeader";
import { EnvironmentCard } from "./components/EnvironmentCard";
import { ExperimentScenariosCard } from "./components/ExperimentScenariosCard";
import { MetricCard, type MetricItem } from "./components/MetricCard";
import { StatusBanner } from "./components/StatusBanner";
import { detectBrowser, EXPERIMENT_SCENARIOS, formatBytesToMb, type InferenceStatusKey, STATUS_CONFIG } from "../../utils/dashboardHelpers";

export function Dashboard() {
  const { estado, modeloId, ultimaMemoria, loadMs } = useInference();
  const browser = useMemo(() => detectBrowser(), []);
  const isCrossOriginIsolated = window.crossOriginIsolated;
  const selectedModel = MODELOS[modeloId];
  const isBusy = estado === "carregando" || estado === "gerando";
  
  const currentStatus =
    STATUS_CONFIG[estado as InferenceStatusKey] ?? STATUS_CONFIG.idle;

  const heapMemory = formatBytesToMb(ultimaMemoria?.jsHeapUsed);
  const wasmMemory = formatBytesToMb(ultimaMemoria?.wasmBytes);

  const formattedLoadTime =
    loadMs != null ? `${(loadMs / 1000).toFixed(2)} s` : "N/D";

  const metrics: MetricItem[] = [
    {
      title: "Modelo selecionado",
      value: selectedModel.rotulo,
      detail: "Modelo de linguagem ativo",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
          <path d="M12 3v3" />
          <path d="M12 18v3" />
          <path d="M3 12h3" />
          <path d="M18 12h3" />
          <circle cx="12" cy="12" r="5" />
          <circle cx="12" cy="12" r="2" />
        </svg>
      ),
      accentClass: "border border-line bg-subtle text-ink",
    },
    {
      title: "Memória Heap JS",
      value: heapMemory,
      detail: "Memória utilizada pelo JavaScript",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
          <rect x="4" y="5" width="16" height="14" rx="2" />
          <path d="M8 9h8M8 13h5M8 17h3" />
        </svg>
      ),
      accentClass: "border border-line bg-subtle text-ink",
    },
    {
      title: "Memória WASM",
      value: wasmMemory,
      detail: "Memória linear do WebAssembly",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
          <path d="M4 5h16v14H4z" />
          <path d="M8 9v6m4-6v6m4-6v6" />
        </svg>
      ),
      accentClass: "border border-line bg-subtle text-ink",
    },
    {
      title: "Carregamento",
      value: formattedLoadTime,
      detail: "Tempo de carregamento do modelo",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      ),
      accentClass: "border border-line bg-subtle text-ink",
    },
  ];

  return (
    <main className="mx-auto w-full max-w-350 space-y-7 px-2 py-4 sm:px-4 sm:py-6">
      <DashboardHeader />
      <StatusBanner status={currentStatus} isBusy={isBusy} />

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-ink">Visão geral</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Indicadores do modelo e do ambiente de execução.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((metric) => (
            <MetricCard key={metric.title} metric={metric} />
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <EnvironmentCard
          browser={browser}
          modelLabel={selectedModel.rotulo}
          isCrossOriginIsolated={isCrossOriginIsolated}
        />
        <ExperimentScenariosCard scenarios={EXPERIMENT_SCENARIOS} />
      </section>
    </main>
  );
}

export default Dashboard;
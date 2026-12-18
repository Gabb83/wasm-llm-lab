import { useInference } from "../../context/InferenceContext";
import { SettingsHeader } from "./components/SettingsHeader";
import { ModelConfigSection } from "./components/ModelConfigSection";
import { EnvironmentInfoSection } from "./components/EnvironmentInfoSection";

export function SettingsPage() {
  const {
    estado, progresso, info, loadMs,
    erro, carregar, descarregar, modeloId,
    setModeloId, maxContext, setMaxContext, maxNewTokens,
    setMaxNewTokens,
  } = useInference();

  return (
    <main className="w-full space-y-4 px-2 py-4">
      <SettingsHeader />

      <ModelConfigSection
        status={estado}
        progress={progresso}
        error={erro}
        modelId={modeloId}
        onModelIdChange={setModeloId}
        maxContext={maxContext}
        onMaxContextChange={setMaxContext}
        maxNewTokens={maxNewTokens}
        onMaxNewTokensChange={setMaxNewTokens}
        onLoad={carregar}
        onUnload={descarregar}
      />

      <EnvironmentInfoSection info={info} loadTimeMs={loadMs} />

      {!window.crossOriginIsolated && (
        <div role="status" className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
          <strong>Isolamento de origem desativado:</strong> sem COOP/COEP, o runtime pode
          perder suporte a multithread (<code>SharedArrayBuffer</code>), afetando a
          padronização dos experimentos.
        </div>
      )}
    </main>
  );
}

export default SettingsPage;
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
    </main>
  );
}

export default SettingsPage;
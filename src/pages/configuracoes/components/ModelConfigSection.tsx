import { useEffect, useState } from "react";
import { checkModelFiles, type ModelFilesCheck } from "../../../utils/checkModelFiles";
import { MODELOS } from "../../../lib/inference/models";
import { LoadProgress, type ProgressData } from "./LoadProgress";

export type ModelId = keyof typeof MODELOS;
export type ModelDefinition = (typeof MODELOS)[ModelId];
export type InferenceState = "ocioso" | "carregando" | "pronto" | "gerando" | "erro";

interface ModelConfigSectionProps {
  status: InferenceState;
  progress: ProgressData | null;
  error: string | null;
  modelId: ModelId;
  onModelIdChange: (id: ModelId) => void;
  maxContext: number;
  onMaxContextChange: (value: number) => void;
  maxNewTokens: number;
  onMaxNewTokensChange: (value: number) => void;
  onLoad: (model: ModelDefinition) => void;
  onUnload: () => void;
}

const STATUS_MAP: Record<InferenceState, { label: string; dotColor: string }> = {
  pronto: { label: "Modelo pronto para uso", dotColor: "bg-neon shadow-[0_0_6px_var(--color-neon-bright)]" },
  carregando: { label: "Carregando modelo...", dotColor: "bg-amber-500" },
  gerando: { label: "Inferência em andamento", dotColor: "bg-neon animate-pulse shadow-[0_0_8px_var(--color-neon-bright)]" },
  erro: { label: "Falha ao carregar", dotColor: "bg-red-600" },
  ocioso: { label: "Nenhum modelo carregado", dotColor: "bg-ink-muted" },
};

export function ModelConfigSection({
  status, progress, error, modelId,
  onModelIdChange, maxContext, onMaxContextChange, maxNewTokens,
  onMaxNewTokensChange, onLoad, onUnload,
}: ModelConfigSectionProps) {
  const isBusy = status === "carregando" || status === "gerando";
  const canUnload =
    status === "pronto" || status === "gerando" || status === "carregando";
  const currentStatus = STATUS_MAP[status] ?? STATUS_MAP.ocioso;
  const selectedModel = MODELOS[modelId];

  const [filesCheck, setFilesCheck] = useState<ModelFilesCheck | null>(null);
  const [checkingFiles, setCheckingFiles] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setCheckingFiles(true);

    checkModelFiles(selectedModel)
      .then((result) => {
        if (!cancelled) setFilesCheck(result);
      })
      .finally(() => {
        if (!cancelled) setCheckingFiles(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedModel]);  

  return (
    <section className="rounded-2xl border border-line bg-surface p-6 shadow-xs">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-line-strong text-xs font-bold text-surface">
            01
          </span>
          <h2 className="font-semibold text-ink">Modelo de linguagem</h2>
        </div>

        <span className="flex items-center gap-2 text-xs font-medium text-ink-muted">
          <span className={`h-2 w-2 rounded-full ${currentStatus.dotColor}`} />
          {currentStatus.label}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-2">
          <label
            htmlFor="model-select"
            className="block text-sm font-medium text-ink"
          >
            Modelo selecionado
          </label>
          <select
            id="model-select"
            value={modelId}
            disabled={isBusy}
            onChange={(event) => onModelIdChange(event.target.value as ModelId)}
            className="w-full cursor-pointer rounded-xl border border-line bg-surface px-4 py-3 text-sm text-ink outline-none transition focus:border-line-strong focus:ring-2 focus:ring-neon/40 disabled:cursor-not-allowed disabled:bg-canvas"
          >
            {Object.values(MODELOS).map((model) => (
              <option key={model.id} value={model.id}>
                {model.rotulo}
              </option>
            ))}
          </select>
          <p className="text-xs text-ink-muted">
            Selecione o modelo que deseja utilizar no laboratório.
          </p>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="context-select"
            className="block text-sm font-medium text-ink"
          >
            Janela de contexto
          </label>
          <select
            id="context-select"
            value={maxContext}
            disabled={status === "gerando"}
            onChange={(event) => onMaxContextChange(Number(event.target.value))}
            className="w-full cursor-pointer rounded-xl border border-line bg-surface px-4 py-3 text-sm text-ink outline-none transition focus:border-line-strong focus:ring-2 focus:ring-neon/40 disabled:cursor-not-allowed disabled:bg-canvas"
          >
            <option value={512}>512 tokens</option>
            <option value={2048}>2.048 tokens</option>
          </select>
          <p className="text-xs text-ink-muted">
            Quantidade máxima de tokens considerada no histórico.
          </p>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="tokens-select"
            className="block text-sm font-medium text-ink"
          >
            Tokens novos (máximo)
          </label>
          <select
            id="tokens-select"
            value={maxNewTokens}
            disabled={status === "gerando"}
            onChange={(event) => onMaxNewTokensChange(Number(event.target.value))}
            className="w-full cursor-pointer rounded-xl border border-line bg-surface px-4 py-3 text-sm text-ink outline-none transition focus:border-line-strong focus:ring-2 focus:ring-neon/40 disabled:cursor-not-allowed disabled:bg-canvas"
          >
            <option value={32}>32 tokens</option>
            <option value={64}>64 tokens</option>
            <option value={128}>128 tokens</option>
          </select>
          <p className="text-xs text-ink-muted">
            Limite de tokens que o modelo poderá gerar em cada resposta.
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 rounded-xl border border-line bg-canvas p-3 sm:grid-cols-3">
        <div>
          <span className="text-xs text-ink-muted">Formato do modelo</span>
          <p className="text-sm font-semibold text-ink">ONNX</p>
        </div>
        <div>
          <span className="text-xs text-ink-muted">Execução</span>
          <p className="text-sm font-semibold text-ink">Local · WebAssembly</p>
        </div>
        <div>
          <span className="text-xs text-ink-muted">Arquivo</span>
          <p className="break-all text-sm font-semibold text-ink">
            {selectedModel.arquivoOnnx}
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          type="button"
          disabled={isBusy || checkingFiles || (filesCheck != null && !filesCheck.ok)}
          onClick={() => onLoad(selectedModel)}
          className="cursor-pointer rounded-xl border border-line-strong bg-line-strong px-5 py-3 text-sm font-semibold text-surface shadow-xs transition hover:-translate-y-0.5 hover:bg-ink hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
        >
          {status === "pronto" ? "Recarregar modelo" : "Carregar modelo"}
        </button>

        {canUnload && (
          <button
            type="button"
            onClick={onUnload}
            className="cursor-pointer rounded-xl border border-red-200 bg-surface px-5 py-3 text-sm font-semibold text-red-700 shadow-xs transition hover:bg-red-50"
          >
            Descarregar modelo
          </button>
        )}

        <p className="text-xs leading-relaxed text-ink-muted">
          O carregamento pode levar alguns instantes, dependendo do tamanho do modelo e do dispositivo.
        </p>
      </div>

      {status === "carregando" && <LoadProgress progress={progress} />}

      {error && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      { filesCheck && !filesCheck.ok && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-800"
        >
          <p className="font-semibold">
            Arquivos ausentes em <code>public{selectedModel.baseUrl}/</code>:
          </p>
          <ul className="mt-1 list-inside list-disc">
            {filesCheck.missing.map((file) => (
              <li key={file}>
                <code>{file}</code>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
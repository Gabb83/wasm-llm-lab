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
  pronto: { label: "Modelo pronto para uso", dotColor: "bg-green-500" },
  carregando: { label: "Carregando modelo...", dotColor: "bg-amber-500" },
  gerando: { label: "Inferência em andamento", dotColor: "bg-amber-500" },
  erro: { label: "Falha ao carregar", dotColor: "bg-red-500" },
  ocioso: { label: "Nenhum modelo carregado", dotColor: "bg-slate-400" },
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
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-xs font-bold text-indigo-600">
            01
          </span>
          <h2 className="font-semibold text-slate-800">Modelo de linguagem</h2>
        </div>

        <span className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <span className={`h-2 w-2 rounded-full ${currentStatus.dotColor}`} />
          {currentStatus.label}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-2">
          <label
            htmlFor="model-select"
            className="block text-sm font-medium text-slate-700"
          >
            Modelo selecionado
          </label>
          <select
            id="model-select"
            value={modelId}
            disabled={isBusy}
            onChange={(event) => onModelIdChange(event.target.value as ModelId)}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-50 cursor-pointer"
          >
            {Object.values(MODELOS).map((model) => (
              <option key={model.id} value={model.id}>
                {model.rotulo}
              </option>
            ))}
          </select>
          <p className="text-xs text-slate-400">
            Selecione o modelo que deseja utilizar no laboratório.
          </p>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="context-select"
            className="block text-sm font-medium text-slate-700"
          >
            Janela de contexto
          </label>
          <select
            id="context-select"
            value={maxContext}
            disabled={status === "gerando"}
            onChange={(event) => onMaxContextChange(Number(event.target.value))}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-50 cursor-pointer"
          >
            <option value={512}>512 tokens</option>
            <option value={2048}>2.048 tokens</option>
          </select>
          <p className="text-xs text-slate-400">
            Quantidade máxima de tokens considerada no histórico.
          </p>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="tokens-select"
            className="block text-sm font-medium text-slate-700"
          >
            Tokens novos (máximo)
          </label>
          <select
            id="tokens-select"
            value={maxNewTokens}
            disabled={status === "gerando"}
            onChange={(event) => onMaxNewTokensChange(Number(event.target.value))}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-50 cursor-pointer"
          >
            <option value={32}>32 tokens</option>
            <option value={64}>64 tokens</option>
            <option value={128}>128 tokens</option>
          </select>
          <p className="text-xs text-slate-400">
            Limite de tokens que o modelo poderá gerar em cada resposta.
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 rounded-xl border border-indigo-100 bg-indigo-50/10 p-3 sm:grid-cols-3">
        <div>
          <span className="text-xs text-slate-500">Formato do modelo</span>
          <p className="text-sm font-semibold text-slate-700">ONNX</p>
        </div>
        <div>
          <span className="text-xs text-slate-500">Execução</span>
          <p className="text-sm font-semibold text-slate-700">Local · WebAssembly</p>
        </div>
        <div>
          <span className="text-xs text-slate-500">Arquivo</span>
          <p className="break-all text-sm font-semibold text-slate-700">
            {selectedModel.arquivoOnnx}
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          type="button"
          disabled={isBusy || checkingFiles || (filesCheck != null && !filesCheck.ok)}
          onClick={() => onLoad(selectedModel)}
          className="rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
          {status === "pronto" ? "Recarregar modelo" : "Carregar modelo"}
        </button>

        {canUnload && (
          <button
            type="button"
            onClick={onUnload}
            className="rounded-xl border border-red-200 bg-white px-5 py-3 text-sm font-semibold text-red-600 shadow-sm transition hover:bg-red-50 cursor-pointer"
          >
            Descarregar modelo
          </button>
        )}

        <p className="text-xs leading-relaxed text-slate-400">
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
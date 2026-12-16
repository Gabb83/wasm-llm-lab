import { MODELOS } from "../../lib/inference/models";
import { useInference } from "../../context/InferenceContext";

const mb = (bytes: number | null) =>
  bytes == null
    ? "Não disponível"
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

function Configuracoes() {
  const {
    estado,
    progresso,
    info,
    loadMs,
    erro,
    carregar,
    descarregar,
    modeloId,
    setModeloId,
    maxContext,
    setMaxContext,
    maxNewTokens,
    setMaxNewTokens,
  } = useInference();

  const ocupado = estado === "carregando" || estado === "gerando";

  const percentual =
    progresso && progresso.total > 0
      ? Math.min(
          100,
          (progresso.loaded / progresso.total) * 100
        )
      : 0;

  const statusTexto =
    estado === "pronto"
      ? "Modelo pronto para uso"
      : estado === "carregando"
        ? "Carregando modelo..."
        : estado === "gerando"
          ? "Inferência em andamento"
          : estado === "erro"
            ? "Falha ao carregar"
            : "Nenhum modelo carregado";

  return (
    <main className="w-full space-y-4 px-2 py-4">
      <header className="flex items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-2xl text-indigo-600">⚙</div>
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">Ambiente</span>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800">Configurações</h1>
          <p className="mt-1 text-sm text-slate-500">Configure o modelo de linguagem e os parâmetros utilizados nas inferências locais.</p>
        </div>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-xs font-bold text-indigo-600">01</span>
            <h2 className="font-semibold text-slate-800">Modelo de linguagem</h2>
          </div>
          <span className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <span
              className={`h-2 w-2 rounded-full ${
                estado === "pronto" ? "bg-green-500" : estado === "erro"
                  ? "bg-red-500" : ocupado
                    ? "bg-amber-500" : "bg-slate-400"}
              `}
            />
            {statusTexto}
          </span>
        </div>
        
        <div className="flex flex-row gap-3">
          <div className="max-w-2xl space-y-2">
            <label
              htmlFor="modelo-config"
              className="block text-sm font-medium text-slate-700"
            >
              Modelo selecionado
            </label>
            <select
              id="modelo-config"
              value={modeloId}
              disabled={ocupado}
              onChange={(event) =>
                setModeloId(event.target.value as typeof modeloId)
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:bg-slate-50"
            >
              {Object.values(MODELOS).map((modelo) => (
                <option key={modelo.id} value={modelo.id}>
                  {modelo.rotulo}
                </option>
              ))}
            </select>
            <p className="text-xs text-slate-400">Selecione o modelo que deseja utilizar no laboratório.</p>
          </div>

          <div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <label
                  htmlFor="contexto-config"
                  className="block text-sm font-medium text-slate-700"
                >
                  Janela de contexto
                </label>

                <select
                  id="contexto-config"
                  value={maxContext}
                  disabled={estado === "gerando"}
                  onChange={(event) =>
                    setMaxContext(Number(event.target.value))
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50"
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
                  htmlFor="tokens-config"
                  className="block text-sm font-medium text-slate-700"
                >
                  Tokens novos (máximo)
                </label>

                <select
                  id="tokens-config"
                  value={maxNewTokens}
                  disabled={estado === "gerando"}
                  onChange={(event) =>
                    setMaxNewTokens(Number(event.target.value))
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50"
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
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 rounded-xl border border-indigo-100 bg-indigo-50/40 p-3 sm:grid-cols-3">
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
              {MODELOS[modeloId].arquivoOnnx}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button
            type="button"
            disabled={ocupado}
            onClick={() => carregar(MODELOS[modeloId])}
            className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
          >
            {estado === "pronto"
              ? "Recarregar modelo"
              : "Carregar modelo"}
          </button>

          {(estado === "pronto" ||
            estado === "gerando" ||
            estado === "carregando") && (
            <button
              type="button"
              onClick={descarregar}
              className="rounded-xl border border-red-200 bg-white px-5 py-3 text-sm font-semibold text-red-600 shadow-sm transition hover:bg-red-50"
            >
              Descarregar modelo
            </button>
          )}
          <p className="text-xs leading-relaxed text-slate-400">O carregamento pode levar alguns instantes, dependendo do tamanho do modelo e do dispositivo.</p>
        </div>

        {/* PROGRESSO */}
        {estado === "carregando" && (
          <div className="mt-6 space-y-2" aria-live="polite">
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">
                Download do modelo
              </span>

              <strong className="text-indigo-600">
                {progresso && progresso.total > 0
                  ? `${percentual.toFixed(0)}%`
                  : "Preparando..."}
              </strong>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-indigo-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all"
                style={{ width: `${percentual}%` }}
              />
            </div>

            {progresso && (
              <p className="text-xs text-slate-400">
                {mb(progresso.loaded)} de {mb(progresso.total)}
              </p>
            )}
          </div>
        )}

        {erro && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {erro}
          </div>
        )}        
      </section>
      
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-xs font-bold text-indigo-600">
              03
            </span>

            <h2 className="font-semibold text-slate-800">
              Informações do ambiente
            </h2>
          </div>

          <span className="text-xs text-slate-400">
            Dados técnicos do runtime
          </span>
        </div>

        {info ? (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3">

            {[
              ["Threads", info.numThreads],
              ["SIMD", String(info.simd)],
              ["Camadas", info.numLayers],
              ["KV heads", info.kvHeads],
              ["Head dimension", info.headDim],
              [
                "Tempo de carregamento",
                loadMs == null
                  ? "—"
                  : `${(loadMs / 1000).toFixed(2)} s`,
              ],
              [
                "Isolamento de origem",
                info.crossOriginIsolated ? "Ativo" : "Inativo",
              ],
            ].map(([label, value]) => (
              <div
                key={String(label)}
                className="rounded-xl border border-slate-100 bg-slate-50 p-4"
              >
                <span className="text-xs text-slate-400">
                  {label}
                </span>

                <p className="mt-2 break-words text-sm font-semibold text-slate-700">
                  {value}
                </p>
              </div>
            ))}

          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center">
            <p className="text-sm text-slate-400">
              As informações técnicas serão exibidas após o
              carregamento de um modelo.
            </p>
          </div>
        )}

        {info && !info.crossOriginIsolated && (
          <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-800">
            O isolamento de origem não está ativo.
            O runtime pode executar com apenas uma thread.
          </p>
        )}
      </section>
      
    </main>
  );
}

export default Configuracoes;
import { Link } from "react-router-dom";
import { MODELOS } from "../../lib/inference/models";
import { useInference } from "../../context/InferenceContext";

function identificarNavegador() {
  const agente = navigator.userAgent;

  if (agente.includes("Firefox/")) return "Mozilla Firefox";
  if (agente.includes("Edg/")) return "Microsoft Edge";
  if (agente.includes("Chrome/")) return "Google Chrome";
  if (agente.includes("Safari/")) return "Safari";

  return "Navegador não identificado";
}

function Dashboard() {
  const {
    estado,
    modeloId,
    info,
    loadMs,
  } = useInference();

  const navegador = identificarNavegador();
  const isolamento = window.crossOriginIsolated;
  const modelo = MODELOS[modeloId];

  const ocupado = estado === "carregando" || estado === "gerando";

  const status = {
    pronto: {
      titulo: "Modelo pronto para utilização",
      descricao: "O ambiente está preparado para executar inferências locais.",
      etiqueta: "Operacional",
      cor: "bg-emerald-500",
      fundo: "bg-emerald-50 text-emerald-700",
    },
    carregando: {
      titulo: "Carregando modelo...",
      descricao: "Aguarde enquanto o modelo é preparado para execução.",
      etiqueta: "Carregando",
      cor: "bg-amber-500",
      fundo: "bg-amber-50 text-amber-700",
    },
    gerando: {
      titulo: "Inferência em andamento",
      descricao: "O modelo está processando uma solicitação.",
      etiqueta: "Em execução",
      cor: "bg-blue-500",
      fundo: "bg-blue-50 text-blue-700",
    },
    erro: {
      titulo: "Falha na inicialização",
      descricao: "Ocorreu um problema durante o carregamento do modelo.",
      etiqueta: "Erro",
      cor: "bg-red-500",
      fundo: "bg-red-50 text-red-700",
    },
    idle: {
      titulo: "Ambiente aguardando inicialização",
      descricao: "Acesse o laboratório para carregar o modelo e iniciar uma sessão.",
      etiqueta: "Não iniciado",
      cor: "bg-amber-500",
      fundo: "bg-amber-50 text-amber-700",
    },
  };

  const statusAtual = status[estado as keyof typeof status] ?? status.idle;

  const memoriaHeap =
    info && "heapUsed" in info
      ? `${((info.heapUsed as number) / 1024 / 1024).toFixed(1)} MB`
      : "—";

  const memoriaWasm =
    info && "wasmMemory" in info
      ? `${((info.wasmMemory as number) / 1024 / 1024).toFixed(1)} MB`
      : "—";

  const metricas = [
    {
      titulo: "Modelo selecionado",
      valor: modelo.rotulo,
      detalhe: "Modelo de linguagem ativo",
      icone: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
          <path d="M12 3v3" />
          <path d="M12 18v3" />
          <path d="M3 12h3" />
          <path d="M18 12h3" />
          <circle cx="12" cy="12" r="5" />
          <circle cx="12" cy="12" r="2" />
        </svg>
      ),
      cor: "bg-indigo-50 text-indigo-600",
    },
    {
      titulo: "Memória Heap JS",
      valor: memoriaHeap,
      detalhe: "Memória utilizada pelo JavaScript",
      icone: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
          <rect x="4" y="5" width="16" height="14" rx="2" />
          <path d="M8 9h8M8 13h5M8 17h3" />
        </svg>
      ),
      cor: "bg-emerald-50 text-emerald-600",
    },
    {
      titulo: "Memória WASM",
      valor: memoriaWasm,
      detalhe: "Memória linear do WebAssembly",
      icone: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
          <path d="M4 5h16v14H4z" />
          <path d="M8 9v6m4-6v6m4-6v6" />
        </svg>
      ),
      cor: "bg-violet-50 text-violet-600",
    },
    {
      titulo: "Carregamento",
      valor: loadMs != null ? `${(loadMs / 1000).toFixed(2)} s` : "—",
      detalhe: "Tempo de carregamento do modelo",
      icone: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      ),
      cor: "bg-amber-50 text-amber-600",
    },
  ];

  const cenarios = [
    { id: "C1", tokens: "512 tokens", intervalo: "30 segundos" },
    { id: "C2", tokens: "2.048 tokens", intervalo: "30 segundos" },
    { id: "C3", tokens: "512 tokens", intervalo: "5 segundos" },
    { id: "C4", tokens: "2.048 tokens", intervalo: "5 segundos" },
  ];

  return (
    <main className="mx-auto w-full max-w-[1400px] space-y-7 px-2 py-4 sm:px-4 sm:py-6">
      <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Ambiente experimental</span>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-800">Dashboard</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500">
            Acompanhe o ambiente de inferência local e visualize as principais informações do sistema.
          </p>
        </div>
        <Link
          to="/laboratorio"
          className="inline-flex items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-200/60 transition hover:-translate-y-0.5 hover:shadow-lg"
        >
          Acessar laboratório
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
            <path d="M5 12h14m-6-6 6 6-6 6" />
          </svg>
        </Link>
      </header>

      <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8v4m0 4h.01" />
            </svg>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-800">
              {statusAtual.titulo}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              {statusAtual.descricao}
            </p>
          </div>
        </div>
        <span className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${statusAtual.fundo}`}>
          <span className={`h-2 w-2 rounded-full ${statusAtual.cor} ${ocupado ? "animate-pulse" : ""}`} />
          {statusAtual.etiqueta}
        </span>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Visão geral</h2>
          <p className="mt-1 text-sm text-slate-500">Indicadores do modelo e do ambiente de execução.</p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metricas.map((item) => (
            <article
              key={item.titulo}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-md"
            >
              <div className={`mb-5 flex h-11 w-11 items-center justify-center rounded-xl ${item.cor}`}>
                {item.icone}
              </div>
              <p className="text-xs font-medium text-slate-500">
                {item.titulo}
              </p>
              <h3 className="mt-2 break-words text-xl font-bold tracking-tight text-slate-800">
                {item.valor}
              </h3>
              <p className="mt-3 text-xs text-slate-400">
                {item.detalhe}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <path d="M7 8h10M7 12h4m-4 4h7" />
              </svg>
            </div>
            <div>
              <h2 className="font-semibold text-slate-800">Ambiente de execução</h2>
              <p className="mt-1 text-xs text-slate-500">Informações técnicas do navegador.</p>
            </div>
          </div>
          <div className="divide-y divide-slate-100">
            {[
              { titulo: "Navegador", valor: navegador },
              { titulo: "Backend previsto", valor: "WebAssembly · CPU" },
              { titulo: "Modelo selecionado", valor: modelo.rotulo },
            ].map((item) => (
              <div key={item.titulo} className="flex items-center justify-between gap-4 py-4">
                <span className="text-sm text-slate-500">
                  {item.titulo}
                </span>
                <span className="text-right text-sm font-semibold text-slate-700">
                  {item.valor}
                </span>
              </div>
            ))}
            <div className="flex items-center justify-between gap-4 py-4">
              <span className="text-sm text-slate-500">Isolamento de origem</span>
              <span className={`inline-flex items-center gap-2 text-sm font-semibold ${isolamento ? "text-emerald-600" : "text-amber-600"}`}>
                <span className={`h-2 w-2 rounded-full ${isolamento ? "bg-emerald-500" : "bg-amber-500"}`} />
                {isolamento ? "Ativado" : "Desativado"}
              </span>
            </div>
          </div>
          {!isolamento && (
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <div className="flex gap-3">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5 shrink-0 text-amber-600">
                  <path d="M12 3 2.8 19h18.4L12 3Z" />
                  <path d="M12 9v4m0 3h.01" />
                </svg>
                <p className="text-xs leading-relaxed text-amber-800">
                  O isolamento de origem não está ativo. Alguns recursos de execução multithread podem ficar indisponíveis.
                </p>
              </div>
            </div>
          )}
        </article>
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
            {cenarios.map((cenario) => (
              <div
                key={cenario.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-indigo-200 hover:bg-indigo-50/40"
              >
                <span className="inline-flex rounded-lg bg-indigo-100 px-2.5 py-1 text-xs font-bold text-indigo-700">
                  {cenario.id}
                </span>
                <h3 className="mt-4 text-lg font-bold text-slate-800">
                  {cenario.tokens}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Intervalo: {cenario.intervalo}
                </p>
              </div>
            ))}
          </div>
        </article>
      </section>
    </main>
  );
}

export default Dashboard;
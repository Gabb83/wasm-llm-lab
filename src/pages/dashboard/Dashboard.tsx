import { Link } from "react-router-dom";
import { MODELOS } from "../../lib/inference/models";
import "./Dashboard.css";

const modeloPadrao = MODELOS.qwen;

function identificarNavegador() {
  const agente = navigator.userAgent;
  if (agente.includes("Firefox/")) return "Mozilla Firefox";
  if (agente.includes("Edg/")) return "Microsoft Edge";
  if (agente.includes("Chrome/")) return "Google Chrome";
  if (agente.includes("Safari/")) return "Safari";
  return "Navegador não identificado";
}

function Dashboard() {
  const navegador = identificarNavegador();
  const isolamento = window.crossOriginIsolated;

  return (
    <section className="pagina-dashboard">
      <header className="dashboard-cabecalho">
        <div>
          <span className="dashboard-eyebrow">AMBIENTE EXPERIMENTAL</span>
          <h1>Dashboard</h1>
          <p>Acompanhe o ambiente de inferência local e acesse as principais funcionalidades.</p>
        </div>
        <Link className="dashboard-acao-principal" to="/laboratorio">
          Abrir laboratório <span aria-hidden="true">→</span>
        </Link>
      </header>

      <section className="dashboard-status" aria-label="Status do ambiente">
        <div className="status-indicador" aria-hidden="true" />
        <div>
          <strong>Ambiente aguardando inicialização</strong>
          <span>Carregue o modelo no Laboratório para iniciar uma sessão de inferência.</span>
        </div>
        <span className="status-etiqueta">Não iniciado</span>
      </section>

      <div className="dashboard-secao-titulo">
        <div>
          <h2>Visão geral</h2>
          <p>Informações do modelo e indicadores da execução atual.</p>
        </div>
      </div>

      <section className="dashboard-grade-metricas" aria-label="Indicadores principais">
        <article className="dashboard-card">
          <div className="card-icone icone-modelo" aria-hidden="true">AI</div>
          <span className="card-rotulo">Modelo padrão</span>
          <strong className="card-valor card-valor-texto">{modeloPadrao.rotulo}</strong>
          <span className="card-detalhe">Configuração inicial · INT8</span>
        </article>

        <article className="dashboard-card">
          <div className="card-icone icone-memoria" aria-hidden="true">⌁</div>
          <span className="card-rotulo">Memória Heap JS</span>
          <strong className="card-valor">—</strong>
          <span className="card-detalhe">Disponível após iniciar a inferência</span>
        </article>

        <article className="dashboard-card">
          <div className="card-icone icone-wasm" aria-hidden="true">W</div>
          <span className="card-rotulo">Memória WASM</span>
          <strong className="card-valor">—</strong>
          <span className="card-detalhe">Memória linear alocada pelo runtime</span>
        </article>

        <article className="dashboard-card">
          <div className="card-icone icone-desempenho" aria-hidden="true">◷</div>
          <span className="card-rotulo">Último TTFT</span>
          <strong className="card-valor">—</strong>
          <span className="card-detalhe">Tempo até o primeiro token</span>
        </article>
      </section>

      <section className="dashboard-grade-inferior">
        <article className="dashboard-painel painel-runtime">
          <div className="painel-cabecalho">
            <div>
              <h2>Ambiente de execução</h2>
              <p>Informações identificadas neste navegador.</p>
            </div>
            <span className="painel-status">Informativo</span>
          </div>
          <dl className="runtime-lista">
            <div><dt>Navegador</dt><dd>{navegador}</dd></div>
            <div><dt>Backend previsto</dt><dd>WebAssembly · CPU</dd></div>
            <div><dt>Isolamento de origem</dt><dd><span className={isolamento ? "texto-ok" : "texto-alerta"}>{isolamento ? "Ativado" : "Desativado"}</span></dd></div>
            <div><dt>Modelo padrão</dt><dd>{modeloPadrao.rotulo}</dd></div>
          </dl>
          {!isolamento && (
            <p className="runtime-aviso">O isolamento de origem não está ativo. Alguns recursos de execução multithread podem ficar indisponíveis.</p>
          )}
        </article>

        <article className="dashboard-painel painel-acessos">
          <div className="painel-cabecalho">
            <div>
              <h2>Acesso rápido</h2>
              <p>Atalhos para as áreas do sistema.</p>
            </div>
          </div>
          <Link to="/laboratorio" className="atalho-item">
            <span className="atalho-simbolo">⌘</span>
            <span><strong>Laboratório</strong><small>Carregar modelo e conversar</small></span>
            <span className="atalho-seta">→</span>
          </Link>
          <Link to="/experimentos" className="atalho-item">
            <span className="atalho-simbolo">▦</span>
            <span><strong>Experimentos</strong><small>Configurar e executar cenários</small></span>
            <span className="atalho-seta">→</span>
          </Link>
          <Link to="/configuracoes" className="atalho-item">
            <span className="atalho-simbolo">⚙</span>
            <span><strong>Configurações</strong><small>Consultar opções do ambiente</small></span>
            <span className="atalho-seta">→</span>
          </Link>
        </article>
      </section>

      <section className="dashboard-painel painel-cenarios">
        <div className="painel-cabecalho">
          <div>
            <h2>Cenários experimentais previstos</h2>
            <p>Matriz 2 × 2 definida no protocolo da pesquisa.</p>
          </div>
          <Link to="/experimentos" className="link-discreto">Ir para experimentos →</Link>
        </div>
        <div className="cenarios-grade">
          <div className="cenario-item"><span>C1</span><strong>512 tokens</strong><small>Intervalo: 30 segundos</small></div>
          <div className="cenario-item"><span>C2</span><strong>2.048 tokens</strong><small>Intervalo: 30 segundos</small></div>
          <div className="cenario-item"><span>C3</span><strong>512 tokens</strong><small>Intervalo: 5 segundos</small></div>
          <div className="cenario-item"><span>C4</span><strong>2.048 tokens</strong><small>Intervalo: 5 segundos</small></div>
        </div>
      </section>

      <footer className="dashboard-rodape">WASM LLM Lab <span>·</span> Monitoramento de inferência local no navegador</footer>
    </section>
  );
}

export default Dashboard;

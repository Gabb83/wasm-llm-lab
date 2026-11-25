import "./Laboratorio.css";

import { useState } from "react";
import type { SyntheticEvent } from "react";
import { useInferenceWorker } from "../../hooks/useInferenceWorker";
import { MODELOS } from "../../lib/inference/models";
import type { ModeloId } from "../../lib/inference/models";
import type { ChatMessage, GenerationMetrics } from "../../lib/inference/protocol";

type Mensagem = {
  id: number;
  role: "usuario" | "sistema";
  content: string;
  metrics?: GenerationMetrics;
};

const mb = (bytes: number | null) => (bytes == null ? "n/d" : `${(bytes / 1024 / 1024).toFixed(1)} MB`);

function Laboratorio() {
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [prompt, setPrompt] = useState("");
  const [modeloId, setModeloId] = useState<ModeloId>("qwen");
  const [maxContext, setMaxContext] = useState(512);
  const [maxNewTokens, setMaxNewTokens] = useState(64);

  const { estado, progresso, info, loadMs, erro, carregar, gerar } = useInferenceWorker();

  const ocupado = estado === "carregando" || estado === "gerando";

  const textoStatus = (() => {
    if (estado === "carregando") {
      if (progresso && progresso.total > 0) {
        return `Baixando modelo… ${mb(progresso.loaded)} / ${mb(progresso.total)}`;
      }
      return "Carregando modelo…";
    }
    if (estado === "pronto" || estado === "gerando") {
      return `${estado === "gerando" ? "Gerando…" : "Modelo pronto"}${
        loadMs ? ` (carregado em ${(loadMs / 1000).toFixed(1)} s)` : ""
      }`;
    }
    if (estado === "erro") return "Erro ao carregar o modelo";
    return "Modelo ainda não carregado";
  })();

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = prompt.trim();
    if (!content || estado !== "pronto") return;

    const idResposta = Date.now() + 1;
    const novaMensagemUsuario: Mensagem = { id: Date.now(), role: "usuario", content };

    // Histórico enviado ao modelo (o worker descarta o mais antigo se não couber na janela)
    const historico: ChatMessage[] = [...mensagens, novaMensagemUsuario]
      .filter((m) => m.content)
      .map((m) => ({
        role: m.role === "usuario" ? "user" : "assistant",
        content: m.content,
      }));

    setMensagens((atuais) => [
      ...atuais,
      novaMensagemUsuario,
      { id: idResposta, role: "sistema", content: "" },
    ]);
    setPrompt("");

    const atualizarResposta = (patch: Partial<Mensagem>) =>
      setMensagens((atuais) => atuais.map((m) => (m.id === idResposta ? { ...m, ...patch } : m)));

    try {
      const { text, metrics } = await gerar(
        { messages: historico, maxNewTokens, maxContext, stopAtEos: true },
        (parcial) => atualizarResposta({ content: parcial }),
      );
      atualizarResposta({ content: text, metrics });
    } catch (e) {
      atualizarResposta({ content: `⚠️ ${e instanceof Error ? e.message : String(e)}` });
    }
  }

  function limparConversa() {
    setMensagens([]);
  }

  return (
    <section className="pagina-laboratorio">
      <header className="cabecalho-pagina">
        <div>
          <h1>Laboratório</h1>
          <p>Ambiente de interação e geração de texto com o modelo local.</p>
        </div>
      </header>

      <section className="painel-modelo">
        <div className="grupo-campo">
          <label htmlFor="modelo">Modelo</label>
          <select
            id="modelo"
            value={modeloId}
            disabled={ocupado}
            onChange={(e) => setModeloId(e.target.value as ModeloId)}
          >
            {Object.values(MODELOS).map((m) => (
              <option key={m.id} value={m.id}>
                {m.rotulo}
              </option>
            ))}
          </select>
        </div>

        <div className="grupo-campo">
          <label htmlFor="contexto">Janela de contexto</label>
          <select
            id="contexto"
            value={maxContext}
            disabled={estado === "gerando"}
            onChange={(e) => setMaxContext(Number(e.target.value))}
          >
            <option value={512}>512 tokens</option>
            <option value={2048}>2.048 tokens</option>
          </select>
        </div>

        <div className="grupo-campo">
          <label htmlFor="maxnovos">Tokens novos (máx.)</label>
          <select
            id="maxnovos"
            value={maxNewTokens}
            disabled={estado === "gerando"}
            onChange={(e) => setMaxNewTokens(Number(e.target.value))}
          >
            <option value={32}>32</option>
            <option value={64}>64</option>
            <option value={128}>128</option>
          </select>
        </div>

        <div className="status-modelo">
          <span className={`indicador-status status-${estado}`}></span>
          <span>{textoStatus}</span>
          <button
            type="button"
            className="botao-secundario"
            disabled={ocupado}
            onClick={() => carregar(MODELOS[modeloId])}
          >
            {estado === "pronto" || estado === "gerando" ? "Recarregar" : "Carregar modelo"}
          </button>
        </div>
      </section>

      {erro && <p role="alert">⚠️ {erro}</p>}

      {info && (
        <p style={{ fontSize: 12, color: "#777" }}>
          Threads: {info.numThreads} · SIMD: {String(info.simd)} · crossOriginIsolated:{" "}
          {String(info.crossOriginIsolated)} · {info.numLayers} camadas · {info.kvHeads} KV heads ·
          head_dim {info.headDim}
          {!info.crossOriginIsolated && " — ATENÇÃO: sem isolamento de origem o ORT roda em 1 thread."}
        </p>
      )}

      {/* Área de conversação */}
      <section className="painel-conversacao">
        <div className="cabecalho-conversacao">
          <h2>Conversação</h2>
          <button
            type="button"
            className="botao-secundario"
            onClick={limparConversa}
            disabled={estado === "gerando"}
          >
            Limpar conversa
          </button>
        </div>

        {/* Mensagens */}
        <div className="area-mensagens">
          {mensagens.length === 0 ? (
            <div className="conversa-vazia">
              <h3>Nova conversa</h3>
              <p>Carregue o modelo e digite uma mensagem abaixo para iniciar a interação.</p>
            </div>
          ) : (
            mensagens.map((mensagem) => (
              <article className={`mensagem mensagem-${mensagem.role}`} key={mensagem.id}>
                <strong>{mensagem.role === "usuario" ? "Você" : "Modelo"}</strong>
                <p>{mensagem.content || "…"}</p>
                {mensagem.metrics && (
                  <small style={{ color: "#777" }}>
                    prompt {mensagem.metrics.promptTokens} tok · gerados {mensagem.metrics.generatedTokens} ·
                    TTFT {mensagem.metrics.ttftMs.toFixed(0)} ms ·{" "}
                    {mensagem.metrics.tokensPerSecond.toFixed(2)} tok/s · heap JS{" "}
                    {mb(mensagem.metrics.memoryEnd.jsHeapUsed)} · WASM {mb(mensagem.metrics.memoryEnd.wasmBytes)}
                  </small>
                )}
              </article>
            ))
          )}
        </div>

        <form className="formulario-mensagem" onSubmit={handleSubmit}>
          <label htmlFor="prompt">Mensagem</label>
          <textarea
            id="prompt"
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder="Digite sua mensagem..."
            rows={3}
          />

          <div className="rodape-mensagem">
            <span>
              {estado === "pronto" || estado === "gerando"
                ? "Inferência local ativa (WASM)."
                : "Carregue o modelo para habilitar o envio."}
            </span>
            <button type="submit" disabled={!prompt.trim() || estado !== "pronto"}>
              Enviar
            </button>
          </div>
        </form>
      </section>
    </section>
  );
}

export default Laboratorio;
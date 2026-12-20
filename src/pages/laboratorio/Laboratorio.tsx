
import "./Laboratorio.css";

import { useState } from "react";
import type { SyntheticEvent } from "react";
import { Link } from "react-router-dom";
import { useInference } from "../../context/InferenceContext";
import { MODELOS } from "../../lib/inference/models";
import type {
  ChatMessage,
  GenerationMetrics,
} from "../../lib/inference/protocol";

type Mensagem = {
  id: number;
  role: "usuario" | "sistema";
  content: string;
  metrics?: GenerationMetrics;
};

const mb = (bytes: number | null) =>
  bytes == null
    ? "n/d"
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

function Laboratorio() {
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [prompt, setPrompt] = useState("");
  const [interrompendo, setInterrompendo] = useState(false);

  const {
    estado,
    progresso,
    info,
    loadMs,
    erro,
    gerar,
    cancelar,
    descarregar,
    modeloId,
    maxContext,
    maxNewTokens,
  } = useInference();

  const textoStatus = (() => {
    if (estado === "carregando") {
      if (progresso && progresso.total > 0) {
        return `Baixando modelo… ${mb(progresso.loaded)} / ${mb(progresso.total)}`;
      }

      return "Carregando modelo…";
    }

    if (estado === "pronto" || estado === "gerando") {
      return `${
        estado === "gerando" ? "Gerando…" : "Modelo pronto"
      }${
        loadMs
          ? ` (carregado em ${(loadMs / 1000).toFixed(1)} s)`
          : ""
      }`;
    }

    if (estado === "erro") {
      return "Erro ao carregar o modelo";
    }

    return "Modelo ainda não carregado";
  })();

  async function handleSubmit(
    event: SyntheticEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const content = prompt.trim();

    if (!content || estado !== "pronto") return;

    const idResposta = Date.now() + 1;

    const novaMensagemUsuario: Mensagem = {
      id: Date.now(),
      role: "usuario",
      content,
    };

    const historico: ChatMessage[] = [
      ...mensagens,
      novaMensagemUsuario,
    ]
      .filter((m) => m.content)
      .map((m) => ({
        role: m.role === "usuario" ? "user" : "assistant",
        content: m.content,
      }));

    setMensagens((atuais) => [
      ...atuais,
      novaMensagemUsuario,
      {
        id: idResposta,
        role: "sistema",
        content: "",
      },
    ]);

    setPrompt("");

    const atualizarResposta = (
      patch: Partial<Mensagem>
    ) =>
      setMensagens((atuais) =>
        atuais.map((m) =>
          m.id === idResposta ? { ...m, ...patch } : m
        )
      );

    try {
      const { text, metrics } = await gerar(
        {
          messages: historico,
          maxNewTokens,
          maxContext,
          stopAtEos: true,
        },
        (parcial) =>
          atualizarResposta({ content: parcial })
      );

      atualizarResposta({
        content:
          text ||
          (metrics.stoppedBy === "cancelled"
            ? "Geração interrompida."
            : ""),
        metrics,
      });
    } catch (e) {
      atualizarResposta({
        content: `⚠️ ${
          e instanceof Error ? e.message : String(e)
        }`,
      });
    } finally {
      setInterrompendo(false);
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
          <p>
            Ambiente de interação e geração de texto com
            o modelo local.
          </p>
        </div>
      </header>

      <section className="painel-modelo">
        <div className="status-modelo">
          <span
            className={`indicador-status status-${estado}`}
          />

          <span>
            <strong>{MODELOS[modeloId].rotulo}</strong>
            {" · "}
            {textoStatus}
          </span>
        </div>

        <div className="acoes-modelo">
          {(estado === "pronto" ||
            estado === "gerando" ||
            estado === "carregando") && (
            <button
              type="button"
              className="botao-secundario botao-perigo"
              onClick={descarregar}
            >
              Descarregar modelo
            </button>
          )}

          <Link
            className="botao-secundario"
            to="/configuracoes"
          >
            Gerenciar configurações
          </Link>
        </div>
      </section>

      {erro && <p role="alert">⚠️ {erro}</p>}

      {info && (
        <p className="mb-3 text-xs text-ink-muted">
          Threads: {info.numThreads}
          {" · "}SIMD: {String(info.simd)}
          {" · "}crossOriginIsolated:{" "}
          {String(info.crossOriginIsolated)}
          {" · "}{info.numLayers} camadas
          {" · "}{info.kvHeads} KV heads
          {" · "}head_dim {info.headDim}
          {!info.crossOriginIsolated &&
            " — ATENÇÃO: sem isolamento de origem o ORT roda em 1 thread."}
        </p>
      )}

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

        <div className="area-mensagens">
          {mensagens.length === 0 ? (
            <div className="conversa-vazia">
              <h3>Nova conversa</h3>

              <p>
                Carregue o modelo e digite uma mensagem
                abaixo para iniciar a interação.
              </p>
            </div>
          ) : (
            mensagens.map((mensagem) => (
              <article
                className={`mensagem mensagem-${mensagem.role}`}
                key={mensagem.id}
              >
                <strong>
                  {mensagem.role === "usuario"
                    ? "Você"
                    : "Modelo"}
                </strong>

                <p>{mensagem.content || "…"}</p>

                {mensagem.metrics && (
                  <small className="mt-2 block text-[11px] text-ink-muted">
                    prompt {mensagem.metrics.promptTokens} tok
                    {" · "}gerados {mensagem.metrics.generatedTokens}
                    {" · "}TTFT{" "}
                    {mensagem.metrics.ttftMs.toFixed(0)} ms
                    {" · "}
                    {mensagem.metrics.tokensPerSecond.toFixed(2)} tok/s
                    {" · "}heap JS{" "}
                    {mb(mensagem.metrics.memoryEnd.jsHeapUsed)}
                    {" · "}WASM{" "}
                    {mb(mensagem.metrics.memoryEnd.wasmBytes)}
                    {mensagem.metrics.stoppedBy === "cancelled" &&
                      " · interrompida"}
                  </small>
                )}
              </article>
            ))
          )}
        </div>

        <form
          className="formulario-mensagem"
          onSubmit={handleSubmit}
        >
          <label htmlFor="prompt">Mensagem</label>

          <textarea
            id="prompt"
            value={prompt}
            onChange={(event) =>
              setPrompt(event.target.value)
            }
            placeholder="Digite sua mensagem..."
            rows={3}
          />

          <div className="rodape-mensagem">
            <span>
              {estado === "pronto" || estado === "gerando"
                ? "Inferência local ativa (WASM)."
                : "Carregue o modelo para habilitar o envio."}
            </span>

            {estado === "gerando" ? (
              <button
                type="button"
                className="botao-interromper"
                onClick={() => {
                  setInterrompendo(true);
                  cancelar();
                }}
                disabled={interrompendo}
              >
                {interrompendo ? "Interrompendo…" : "Interromper geração"}
              </button>
            ) : (
              <button
                type="submit"
                disabled={
                  !prompt.trim() || estado !== "pronto"
                }
              >
                Enviar
              </button>
            )}
          </div>
        </form>
      </section>
    </section>
  );
}

export default Laboratorio;

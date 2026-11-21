import "./Laboratorio.css";

import { useState } from "react";
import type { SyntheticEvent } from "react";

type Mensagem = {
  id: number;
  role: "usuario" | "sistema";
  content: string;
};

function Laboratorio() {
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [prompt, setPrompt] = useState("");

  function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = prompt.trim();
    if (!content) return;

    setMensagens((atuais) => [
      ...atuais,
      {
        id: Date.now(),
        role: "usuario",
        content
      }
    ]);

    setPrompt("");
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
            Ambiente de interação e geração de texto
            com o modelo local.
          </p>
        </div>
      </header>

      <section className="painel-modelo">
        <div className="grupo-campo">
          <label htmlFor="modelo">Modelo</label>
          <select id="modelo" defaultValue="qwen">
            <option value="qwen">
              Qwen2.5-0.5B-Instruct
            </option>
            <option value="smollm">
              SmolLM2-360M-Instruct
            </option>
          </select>
        </div>

        <div className="status-modelo">
          <span className="indicador-status"></span>
          <span>Modelo ainda não carregado</span>
        </div>
      </section>

      {/* Área de conversação */}
      <section className="painel-conversacao">

        <div className="cabecalho-conversacao">
          <h2>Conversação</h2>
          <button
            type="button"
            className="botao-secundario"
            onClick={limparConversa}
          >
            Limpar conversa
          </button>
        </div>

        {/* Mensagens */}
        <div className="area-mensagens">
          {mensagens.length === 0 ? (
            <div className="conversa-vazia">
              <h3>Nova conversa</h3>
              <p>
                Digite uma mensagem abaixo
                para iniciar a interação.
              </p>
            </div>
          ) : (
            mensagens.map((mensagem) => (
              <article
                className={`mensagem mensagem-${mensagem.role}`}
                key={mensagem.id}
              >
                <strong>{mensagem.role === "usuario" ? "Você" : "Sistema"}</strong>
                <p>{mensagem.content}</p>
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
            <span>Inferência local ainda não conectada.</span>
            <button
              type="submit"
              disabled={!prompt.trim()}
            >
              Enviar
            </button>
          </div>
        </form>
      </section>
    </section>
  );
}

export default Laboratorio;

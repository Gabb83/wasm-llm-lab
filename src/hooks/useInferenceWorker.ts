import { useCallback, useEffect, useRef, useState } from "react";
import type { ModeloConfig } from "../lib/inference/models";
import type {
  FromWorker,
  GenerationMetrics,
  GenerationParams,
  MemorySnapshot,
  RuntimeInfo,
  ToWorker,
} from "../lib/inference/protocol";

export type EstadoModelo = "ocioso" | "carregando" | "pronto" | "gerando" | "erro";

type Pendente = {
  onToken: (texto: string) => void;
  resolve: (r: { text: string; metrics: GenerationMetrics }) => void;
  reject: (e: Error) => void;
};

export function useInferenceWorker() {
  const workerRef = useRef<Worker | null>(null);
  const pendentes = useRef(new Map<number, Pendente>());
  const proximoId = useRef(1);

  const [estado, setEstado] = useState<EstadoModelo>("ocioso");
  const [progresso, setProgresso] = useState<{ loaded: number; total: number } | null>(null);
  const [info, setInfo] = useState<RuntimeInfo | null>(null);
  const [loadMs, setLoadMs] = useState<number | null>(null);
  const [ultimaMemoria, setUltimaMemoria] = useState<MemorySnapshot | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const criarWorker = useCallback(() => {
    const worker = new Worker(new URL("../lib/inference/inference.worker.ts", import.meta.url), {
      type: "module",
    });
    const mapa = pendentes.current;

    worker.onmessage = (ev: MessageEvent<FromWorker>) => {
      const msg = ev.data;
      switch (msg.type) {
        case "progress":
          setProgresso({ loaded: msg.loaded, total: msg.total });
          break;
        case "loaded":
          setInfo(msg.info);
          setLoadMs(msg.loadMs);
          setProgresso(null);
          setEstado("pronto");
          break;
        case "unloaded":
          setInfo(null);
          setLoadMs(null);
          setUltimaMemoria(null);
          setProgresso(null);
          setErro(null);
          setEstado("ocioso");
          break;
        case "token":
          mapa.get(msg.requestId)?.onToken(msg.text);
          break;
        case "done":
          setUltimaMemoria(msg.metrics.memoryEnd);
          mapa.get(msg.requestId)?.resolve({ text: msg.text, metrics: msg.metrics });
          mapa.delete(msg.requestId);
          setEstado("pronto");
          break;
        case "error":
          setErro(msg.message);
          if (msg.requestId !== undefined) {
            mapa.get(msg.requestId)?.reject(new Error(msg.message));
            mapa.delete(msg.requestId);
            setEstado("pronto"); // o modelo continua carregado
          } else {
            setProgresso(null);
            setEstado("erro");
          }
          break;
      }
    };

    return worker;
  }, []);

  useEffect(() => {
    const worker = criarWorker();
    workerRef.current = worker;
    const mapa = pendentes.current;

    return () => {
      worker.terminate();
      workerRef.current = null;
      mapa.clear();
    };
  }, [criarWorker]);

  const carregar = useCallback((modelo: ModeloConfig) => {
    setErro(null);
    setInfo(null);
    setLoadMs(null);
    setUltimaMemoria(null);
    setEstado("carregando");
    const msg: ToWorker = { type: "load", model: modelo };
    workerRef.current?.postMessage(msg);
  }, []);

  const gerar = useCallback((params: GenerationParams, onToken: (texto: string) => void) => {
    return new Promise<{ text: string; metrics: GenerationMetrics }>((resolve, reject) => {
      const worker = workerRef.current;
      if (!worker) return reject(new Error("Worker indisponível."));
      const requestId = proximoId.current++;
      pendentes.current.set(requestId, { onToken, resolve, reject });
      setErro(null);
      setEstado("gerando");
      const msg: ToWorker = { type: "generate", requestId, params };
      worker.postMessage(msg);
    });
  }, []);

  const cancelar = useCallback(() => {
    const msg: ToWorker = { type: "cancel" };
    workerRef.current?.postMessage(msg);
  }, []);

  const descarregar = useCallback(() => {
    for (const pendente of pendentes.current.values()) {
      pendente.reject(new Error("Modelo descarregado."));
    }
    pendentes.current.clear();

    workerRef.current?.terminate();
    workerRef.current = criarWorker();

    setProgresso(null);
    setInfo(null);
    setLoadMs(null);
    setUltimaMemoria(null)
    setErro(null);
    setEstado("ocioso");
  }, [criarWorker]);

  return { estado, progresso, info, loadMs, ultimaMemoria, erro, carregar, gerar, cancelar, descarregar };
}
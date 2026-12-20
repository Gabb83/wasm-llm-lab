export type ScenarioId = "C1" | "C2" | "C3" | "C4";

export type ExperimentScenarioConfig = {
  id: ScenarioId;
  maxContext: 512 | 2048;
  intervalSec: 30 | 5;
  frequencyLabel: "Baixa" | "Alta";
  description: string;
}

export const EXPERIMENT_MATRIX: Record<ScenarioId, ExperimentScenarioConfig> = {
 C1: {
    id: "C1",
    maxContext: 512,
    intervalSec: 30,
    frequencyLabel: "Baixa",
    description: "Janela curta com espaçamento longo entre inferências.",
  },
  C2: {
    id: "C2",
    maxContext: 2048,
    intervalSec: 30,
    frequencyLabel: "Baixa",
    description: "Janela longa com espaçamento longo entre inferências.",
  },
  C3: {
    id: "C3",
    maxContext: 512,
    intervalSec: 5,
    frequencyLabel: "Alta",
    description: "Janela curta com maior pressão de frequência / GC.",
  },
  C4: {
    id: "C4",
    maxContext: 2048,
    intervalSec: 5,
    frequencyLabel: "Alta",
    description: "Janela longa e frequência alta (maior estresse de KV cache).",
  }, 
}

export const DEFAULT_EXPERIMENT_PROMPTS: readonly string[] = [
  "Explique em três frases o que é memória linear no WebAssembly.",
  "Resuma o papel do garbage collector do V8 durante inferência local.",
];
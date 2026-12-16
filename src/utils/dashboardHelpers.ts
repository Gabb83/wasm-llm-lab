export type InferenceStatusKey = "pronto" | "carregando" | "gerando" | "erro" | "idle";

export interface StatusConfig {
  title: string;
  description: string;
  badgeLabel: string;
  dotColor: string;
  badgeStyle: string;
}

export interface ExperimentScenario {
  id: string;
  tokens: string;
  interval: string;
}

export const STATUS_CONFIG: Record<InferenceStatusKey, StatusConfig> = {
  pronto: {
    title: "Modelo pronto para utilização",
    description: "O ambiente está preparado para executar inferências locais.",
    badgeLabel: "Operacional",
    dotColor: "bg-emerald-500",
    badgeStyle: "bg-emerald-50 text-emerald-700",
  },
  carregando: {
    title: "Carregando modelo...",
    description: "Aguarde enquanto o modelo é preparado para execução.",
    badgeLabel: "Carregando",
    dotColor: "bg-amber-500",
    badgeStyle: "bg-amber-50 text-amber-700",
  },
  gerando: {
    title: "Inferência em andamento",
    description: "O modelo está processando uma solicitação.",
    badgeLabel: "Em execução",
    dotColor: "bg-blue-500",
    badgeStyle: "bg-blue-50 text-blue-700",
  },
  erro: {
    title: "Falha na inicialização",
    description: "Ocorreu um problema durante o carregamento do modelo.",
    badgeLabel: "Erro",
    dotColor: "bg-red-500",
    badgeStyle: "bg-red-50 text-red-700",
  },
  idle: {
    title: "Ambiente aguardando inicialização",
    description: "Acesse o laboratório para carregar o modelo e iniciar uma sessão.",
    badgeLabel: "Não iniciado",
    dotColor: "bg-amber-500",
    badgeStyle: "bg-amber-50 text-amber-700",
  },
};

export const EXPERIMENT_SCENARIOS: ExperimentScenario[] = [
  { id: "C1", tokens: "512 tokens", interval: "30 segundos" },
  { id: "C2", tokens: "2.048 tokens", interval: "30 segundos" },
  { id: "C3", tokens: "512 tokens", interval: "5 segundos" },
  { id: "C4", tokens: "2.048 tokens", interval: "5 segundos" },
];

export function detectBrowser(): string {
  const userAgent = navigator.userAgent;

  if (userAgent.includes("Firefox/")) return "Mozilla Firefox";
  if (userAgent.includes("Edg/")) return "Microsoft Edge";
  if (userAgent.includes("Chrome/")) return "Google Chrome";
  if (userAgent.includes("Safari/")) return "Safari";

  return "Navegador não identificado";
}

export function formatBytesToMb(info: unknown, key: string): string {
  if (info && typeof info === "object" && key in info) {
    const value = (info as Record<string, unknown>)[key];
    if (typeof value === "number") {
      return `${(value / 1024 / 1024).toFixed(1)} MB`;
    }
  }
  return "—";
}
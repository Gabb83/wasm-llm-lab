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
    dotColor: "bg-neon shadow-[0_0_8px_var(--color-neon-bright)]",
    badgeStyle: "border border-neon-ink/20 bg-neon-soft text-neon-ink",
  },
  carregando: {
    title: "Carregando modelo...",
    description: "Aguarde enquanto o modelo é preparado para execução.",
    badgeLabel: "Carregando",
    dotColor: "bg-amber-500",
    badgeStyle: "border border-amber-200 bg-amber-50 text-amber-800",
  },
  gerando: {
    title: "Inferência em andamento",
    description: "O modelo está processando uma solicitação.",
    badgeLabel: "Em execução",
    dotColor: "bg-neon shadow-[0_0_8px_var(--color-neon-bright)]",
    badgeStyle: "border border-neon bg-neon-soft text-neon-ink",
  },
  erro: {
    title: "Falha na inicialização",
    description: "Ocorreu um problema durante o carregamento do modelo.",
    badgeLabel: "Erro",
    dotColor: "bg-red-600",
    badgeStyle: "border border-red-200 bg-red-50 text-red-700",
  },
  idle: {
    title: "Ambiente aguardando inicialização",
    description: "Acesse o laboratório para carregar o modelo e iniciar uma sessão.",
    badgeLabel: "Não iniciado",
    dotColor: "bg-ink-muted",
    badgeStyle: "border border-line bg-subtle text-ink-muted",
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

export function formatBytesToMb(bytes: number | null | undefined): string {
  if (typeof bytes === "number" && Number.isFinite(bytes)) {
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  }
  return "—";
}
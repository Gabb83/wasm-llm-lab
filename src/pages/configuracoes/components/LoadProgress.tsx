export interface ProgressData {
  loaded: number;
  total: number;
}

interface LoadProgressProps {
  progress: ProgressData | null;
}

const formatMegabytes = (bytes: number | null): string =>
  bytes == null ? "Não disponível" : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

export function LoadProgress({ progress }: LoadProgressProps) {
  const hasTotal = progress != null && progress.total > 0;
  
  const percentage = hasTotal
    ? Math.min(100, (progress.loaded / progress.total) * 100)
    : 0;

  return (
    <div className="mt-6 space-y-2" aria-live="polite">
      <div className="flex justify-between text-xs">
        <span className="text-ink-muted">Download do modelo</span>
        <strong className="text-neon-ink">
          {hasTotal ? `${percentage.toFixed(0)}%` : "Preparando..."}
        </strong>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-subtle">
        <div
          className="h-full rounded-full bg-neon shadow-[0_0_10px_var(--color-neon-bright)] transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>

      { progress && (
        <p className="text-xs text-ink-muted">
          {formatMegabytes(progress.loaded)} de {formatMegabytes(progress.total)}
        </p>
      )}
    </div>
  );
}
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
        <span className="text-slate-500">Download do modelo</span>
        <strong className="text-indigo-600">
          {hasTotal ? `${percentage.toFixed(0)}%` : "Preparando..."}
        </strong>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-indigo-100">
        <div
          className="h-full rounded-full bg-linear-to-r from-blue-500 to-indigo-500 transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>

      { progress && (
        <p className="text-xs text-slate-400">
          {formatMegabytes(progress.loaded)} de {formatMegabytes(progress.total)}
        </p>
      )}
    </div>
  );
}
import type { ReactNode } from "react";

export interface MetricItem {
  title: string;
  value: string;
  detail: string;
  icon: ReactNode;
  accentClass: string;
}

interface MetricCardProps {
  metric: MetricItem;
}

export function MetricCard({ metric }: MetricCardProps) {
  return (
    <article className="group rounded-2xl border border-line bg-surface p-3 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-md">
      <div className="mb-4 flex items-center gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${metric.accentClass}`}
        >
          {metric.icon}
        </div>
        <p className="text-xs font-medium text-ink-muted">{metric.title}</p>
      </div>

      <h3 className="wrap-break-word text-md font-bold tracking-tight text-ink">
        {metric.value}
      </h3>
    </article>
  );
}
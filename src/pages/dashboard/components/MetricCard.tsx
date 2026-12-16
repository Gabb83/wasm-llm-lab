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
    <article className="group rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-md">
      <div className="mb-4 flex items-center gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${metric.accentClass}`}
        >
          {metric.icon}
        </div>
        <p className="text-xs font-medium text-slate-500">{metric.title}</p>
      </div>

      <h3 className="wrap-break-word text-md font-bold tracking-tight text-slate-800">
        {metric.value}
      </h3>
    </article>
  );
}
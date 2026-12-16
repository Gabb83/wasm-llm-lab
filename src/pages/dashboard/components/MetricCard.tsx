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
    <article className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-md">
      <div className={`mb-5 flex h-11 w-11 items-center justify-center rounded-xl ${metric.accentClass}`}>
        {metric.icon}
      </div>
      <p className="text-xs font-medium text-slate-500">{metric.title}</p>
      <h3 className="mt-2 wrap-break-words text-xl font-bold tracking-tight text-slate-800">
        {metric.value}
      </h3>
      <p className="mt-3 text-xs text-slate-400">{metric.detail}</p>
    </article>
  );
}
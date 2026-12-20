import type { StatusConfig } from "../../../utils/dashboardHelpers";

interface StatusBannerProps {
  status: StatusConfig;
  isBusy: boolean;
}

export function StatusBanner({ status, isBusy }: StatusBannerProps) {
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-4">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
            isBusy
              ? "border-neon bg-neon-soft text-neon-ink"
              : "border-line bg-subtle text-ink"
          }`}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v4m0 4h.01" />
          </svg>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-ink">{status.title}</h2>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">{status.description}</p>
        </div>
      </div>

      <span className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${status.badgeStyle}`}>
        <span className={`h-2 w-2 rounded-full ${status.dotColor} ${isBusy ? "animate-pulse" : ""}`} />
        {status.badgeLabel}
      </span>
    </section>
  );
}
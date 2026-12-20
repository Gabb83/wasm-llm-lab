
import { NavLink } from "react-router-dom";

function Sidebar() {
  const menuItems = [
    {
      to: "/",
      label: "Dashboard",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
          <rect x="3" y="3" width="7" height="9" rx="1.5" />
          <rect x="14" y="3" width="7" height="5" rx="1.5" />
          <rect x="14" y="12" width="7" height="9" rx="1.5" />
          <rect x="3" y="16" width="7" height="5" rx="1.5" />
        </svg>
      ),
    },
    {
      to: "/laboratorio",
      label: "Laboratório",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
          <path d="M9 3h6" />
          <path d="M10 3v6.5l-5.5 9A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-2.5L14 9.5V3" />
          <path d="M8 15h8" />
          <path d="M9.5 18h5" />
        </svg>
      ),
    },
    {
      to: "/experimentos",
      label: "Experimentos",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
          <path d="M12 3v3" />
          <path d="M12 18v3" />
          <path d="M3 12h3" />
          <path d="M18 12h3" />
          <path d="m5.6 5.6 2.1 2.1" />
          <path d="m16.3 16.3 2.1 2.1" />
          <path d="m18.4 5.6-2.1 2.1" />
          <path d="m7.7 16.3-2.1 2.1" />
          <circle cx="12" cy="12" r="4" />
        </svg>
      ),
    },
    {
      to: "/configuracoes",
      label: "Configurações",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
          <path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" />
          <path d="m19.4 15 .1.1a1.8 1.8 0 0 1-2.5 2.5l-.1-.1a1.8 1.8 0 0 0-3 .9v.2a1.8 1.8 0 0 1-3.6 0v-.2a1.8 1.8 0 0 0-3-.9l-.1.1a1.8 1.8 0 0 1-2.5-2.5l.1-.1a1.8 1.8 0 0 0-.9-3h-.2a1.8 1.8 0 0 1 0-3.6h.2a1.8 1.8 0 0 0 .9-3l-.1-.1a1.8 1.8 0 0 1 2.5-2.5l.1.1a1.8 1.8 0 0 0 3-.9v-.2a1.8 1.8 0 0 1 3.6 0v.2a1.8 1.8 0 0 0 3 .9l.1-.1a1.8 1.8 0 0 1 2.5 2.5l-.1.1a1.8 1.8 0 0 0 .9 3h.2a1.8 1.8 0 0 1 0 3.6h-.2a1.8 1.8 0 0 0-.9 3Z" />
        </svg>
      ),
    },
  ];

  return (
    <aside className="flex min-h-screen w-64 shrink-0 flex-col border-r border-line bg-surface px-4 py-6">
      <div className="mb-9 border-b border-line px-2 pb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-line-strong bg-line-strong text-neon shadow-sm">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-6 w-6"
            >
              <path d="M12 3v3" />
              <path d="M12 18v3" />
              <path d="M3 12h3" />
              <path d="M18 12h3" />
              <path d="m5.6 5.6 2.1 2.1" />
              <path d="m16.3 16.3 2.1 2.1" />
              <path d="m18.4 5.6-2.1 2.1" />
              <path d="m7.7 16.3-2.1 2.1" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="12" cy="12" r="1" />
            </svg>
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-ink">
              wasm-llm-lab
            </h2>
          </div>
        </div>
      </div>

      <nav className="flex-1">
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-ink-muted">Menu principal</p>
        <ul className="space-y-1.5">
          {menuItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `group relative flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "border border-line bg-subtle text-ink shadow-xs"
                      : "border border-transparent text-ink-muted hover:bg-canvas hover:text-ink"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute bottom-2 left-0 top-2 w-1 rounded-r-full bg-neon shadow-[0_0_8px_var(--color-neon-bright)]" />
                    )}
                    <span
                      className={`transition-colors duration-200 ${
                        isActive
                          ? "text-neon-ink"
                          : "text-ink-muted group-hover:text-ink"
                      }`}
                    >
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="ml-auto h-1.5 w-1.5 rounded-full bg-neon shadow-[0_0_6px_var(--color-neon-bright)]" />
                    )}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-6 border-t border-line pt-5">
        <div className="rounded-xl border border-line bg-canvas p-3">
          <div className="mb-2 flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-neon-bright opacity-50" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-neon shadow-[0_0_6px_var(--color-neon-bright)]" />
            </span>
            <span className="text-xs font-semibold text-ink">Ambiente disponível</span>
          </div>
          <p className="pl-[18px] text-[11px] leading-relaxed text-ink-muted">Sistema pronto para utilização.</p>
        </div>
        <p className="mt-4 text-center text-[10px] font-medium tracking-wide text-ink-muted">WASM LLM LAB © 2026</p>
      </div>
    </aside>
  );
}

export default Sidebar;

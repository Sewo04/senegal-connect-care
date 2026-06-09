import { Link, Outlet } from "@tanstack/react-router";
import { useState } from "react";

const navItems = [
  { to: "/", label: "Accueil" },
  { to: "/services", label: "Services" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteLayout() {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <header className="fixed top-0 inset-x-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="mx-auto max-w-6xl px-4 md:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-bold text-lg">
            <span className="text-2xl" aria-hidden>🩺</span>
            <span className="text-primary">MediLink</span>
          </Link>
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                activeOptions={{ exact: true }}
                className="px-4 py-2 text-sm font-medium rounded-md text-muted-foreground hover:text-primary hover:bg-secondary transition-colors"
                activeProps={{ className: "px-4 py-2 text-sm font-medium rounded-md text-primary bg-secondary" }}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <button
            className="md:hidden p-2 rounded-md hover:bg-secondary"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {open ? <><path d="M18 6 6 18" /><path d="m6 6 12 12" /></> : <><path d="M3 6h18" /><path d="M3 12h18" /><path d="M3 18h18" /></>}
            </svg>
          </button>
        </div>
        {open && (
          <nav className="md:hidden border-t border-border bg-background">
            <div className="px-4 py-2 flex flex-col">
              {navItems.map((n) => (
                <Link
                  key={n.to}
                  to={n.to}
                  onClick={() => setOpen(false)}
                  activeOptions={{ exact: true }}
                  className="px-3 py-3 text-sm font-medium rounded-md text-muted-foreground"
                  activeProps={{ className: "px-3 py-3 text-sm font-medium rounded-md text-primary bg-secondary" }}
                >
                  {n.label}
                </Link>
              ))}
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1 pt-16">
        <Outlet />
      </main>

      <footer className="border-t border-border bg-secondary/50">
        <div className="mx-auto max-w-6xl px-4 md:px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <span className="text-xl" aria-hidden>🩺</span>
            <span className="font-semibold text-foreground">MediLink</span>
            <span>© {new Date().getFullYear()}</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-primary transition-colors">Mentions légales</a>
            <a href="mailto:contact@medilink.sn" className="hover:text-primary transition-colors">contact@medilink.sn</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

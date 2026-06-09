import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Services — MediLink" },
      { name: "description", content: "Découvrez les services d'orientation médicale, d'urgence et de relais santé proposés par MediLink." },
      { property: "og:title", content: "Services — MediLink" },
      { property: "og:description", content: "Liste des services MediLink par zone et délai moyen." },
    ],
  }),
  component: ServicesPage,
});

type Category = "Orientation médicale" | "Urgence" | "Relais santé";
type Status = "Disponible" | "Indisponible";

interface Service {
  name: string;
  zone: string;
  delay: string;
  status: Status;
  category: Category;
}

const services: Service[] = [
  { name: "Orientation médicale rapide", zone: "Bakakak, Bambey", delay: "10 min", status: "Disponible", category: "Orientation médicale" },
  { name: "Appel d'urgence prioritaire", zone: "Bambey Centre", delay: "5 min", status: "Disponible", category: "Urgence" },
  { name: "Relais santé communautaire", zone: "Ndangalma", delay: "15 min", status: "Indisponible", category: "Relais santé" },
  { name: "Orientation vers poste de santé", zone: "Dinguiraye", delay: "12 min", status: "Disponible", category: "Orientation médicale" },
  { name: "Assistance faible connectivité", zone: "Lambaye", delay: "8 min", status: "Disponible", category: "Orientation médicale" },
  { name: "Suivi et orientation non urgente", zone: "Khourou Mbacké", delay: "20 min", status: "Disponible", category: "Relais santé" },
];

const filters = ["Tous", "Orientation médicale", "Urgence", "Relais santé"] as const;
type Filter = (typeof filters)[number];

function ServicesPage() {
  const [active, setActive] = useState<Filter>("Tous");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);

  const visible = useMemo(
    () => (active === "Tous" ? services : services.filter((s) => s.category === active)),
    [active]
  );

  async function handleConsult(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim() || loading) return;
    setError(null);
    setResult(null);
    setLoading(true);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    try {
      const res = await fetch("https://api.dify.ai/v1/workflows/run", {
        method: "POST",
        headers: {
          Authorization: "Bearer app-SEbYGwkwYlxRs9UCexrVQaTF",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          inputs: { query },
          response_mode: "blocking",
          user: "MediLink-" + Date.now(),
        }),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error("http");
      const data = await res.json();
      const outputs = data?.data?.outputs;
      const text =
        typeof outputs === "string"
          ? outputs
          : outputs?.text || outputs?.answer || outputs?.result || JSON.stringify(outputs, null, 2);
      setResult(text || "Aucune réponse reçue.");
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setError("La réponse prend trop de temps — réessayez");
      } else {
        setError("Service temporairement indisponible");
      }
    } finally {
      clearTimeout(timeout);
      setLoading(false);
    }
  }


  return (
    <section className="py-12 md:py-20">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <header className="mb-10 md:mb-12">
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">Nos services</h1>
          <p className="mt-3 text-muted-foreground text-lg max-w-2xl">
            Explorez les services disponibles dans votre zone et leurs délais moyens de prise en charge.
          </p>
        </header>

        {/* AI Consultation */}
        <div className="mb-12 bg-card border border-border rounded-2xl p-6 md:p-8 shadow-[var(--shadow-card)]">
          <h2 className="text-xl md:text-2xl font-bold mb-2">Consulter l'agent IA</h2>
          <p className="text-muted-foreground text-sm mb-5">
            Décrivez votre situation pour obtenir une orientation médicale instantanée.
          </p>
          <form onSubmit={handleConsult} className="space-y-4">
            <textarea
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Décrivez vos symptômes ou posez votre question médicale..."
              rows={4}
              className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-y"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-semibold text-primary-foreground bg-primary hover:bg-primary/90 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            >
              {loading && (
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                </svg>
              )}
              {loading ? "Analyse en cours..." : "Obtenir une orientation"}
            </button>
          </form>

          {error && (
            <div className="mt-5 p-4 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm font-medium">
              {error}
            </div>
          )}

          {(loading || result) && !error && (
            <div className="mt-5 p-5 rounded-lg bg-muted/60 border border-border text-sm">
              {loading ? (
                <div className="flex items-center gap-3 text-muted-foreground">
                  <svg className="animate-spin h-5 w-5 text-primary" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                  </svg>
                  Recherche d'une orientation médicale...
                </div>
              ) : (
                <div className="whitespace-pre-wrap text-foreground leading-relaxed">{result}</div>
              )}
            </div>
          )}
        </div>



        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-8">
          {filters.map((f) => {
            const isActive = active === f;
            return (
              <button
                key={f}
                onClick={() => setActive(f)}
                className={
                  "px-4 py-2 rounded-full text-sm font-medium border transition-all " +
                  (isActive
                    ? "bg-primary text-primary-foreground border-primary shadow-[var(--shadow-soft)]"
                    : "bg-background text-muted-foreground border-border hover:border-primary hover:text-primary")
                }
              >
                {f}
              </button>
            );
          })}
        </div>

        {/* Desktop table */}
        <div className="hidden md:block bg-card border border-border rounded-2xl overflow-hidden shadow-[var(--shadow-card)]">
          <table className="w-full">
            <thead className="bg-secondary/60 text-sm">
              <tr className="text-left">
                <th className="px-6 py-4 font-semibold">Service</th>
                <th className="px-6 py-4 font-semibold">Zone</th>
                <th className="px-6 py-4 font-semibold">Délai moyen</th>
                <th className="px-6 py-4 font-semibold">Statut</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((s, i) => (
                <tr key={s.name} className={"border-t border-border " + (i % 2 ? "bg-background" : "bg-card")}>
                  <td className="px-6 py-4 font-medium">{s.name}</td>
                  <td className="px-6 py-4 text-muted-foreground">{s.zone}</td>
                  <td className="px-6 py-4 text-muted-foreground">{s.delay}</td>
                  <td className="px-6 py-4">
                    <StatusBadge status={s.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="md:hidden grid gap-4">
          {visible.map((s) => (
            <div key={s.name} className="bg-card border border-border rounded-xl p-5 shadow-[var(--shadow-card)]">
              <div className="flex items-start justify-between gap-3 mb-3">
                <h3 className="font-semibold">{s.name}</h3>
                <StatusBadge status={s.status} />
              </div>
              <dl className="text-sm space-y-1.5 text-muted-foreground">
                <div className="flex justify-between"><dt>Zone</dt><dd className="text-foreground">{s.zone}</dd></div>
                <div className="flex justify-between"><dt>Délai moyen</dt><dd className="text-foreground">{s.delay}</dd></div>
                <div className="flex justify-between"><dt>Catégorie</dt><dd className="text-foreground">{s.category}</dd></div>
              </dl>
            </div>
          ))}
        </div>

        {visible.length === 0 && (
          <p className="text-center py-10 text-muted-foreground">Aucun service dans cette catégorie.</p>
        )}
      </div>
    </section>
  );
}

function StatusBadge({ status }: { status: Status }) {
  const ok = status === "Disponible";
  return (
    <span
      className={
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold " +
        (ok ? "bg-success/10 text-success" : "bg-muted text-muted-foreground")
      }
    >
      <span className={"w-1.5 h-1.5 rounded-full " + (ok ? "bg-success" : "bg-muted-foreground")} />
      {status}
    </span>
  );
}

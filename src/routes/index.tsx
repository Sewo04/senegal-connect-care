import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MediLink — Orientation médicale rapide en zone rurale" },
      { name: "description", content: "Obtenez une orientation médicale fiable en moins de 15 minutes, adaptée aux zones rurales du Sénégal." },
      { property: "og:title", content: "MediLink — Orientation médicale rapide" },
      { property: "og:description", content: "Solution d'orientation médicale pour les zones rurales, même avec une connexion limitée." },
    ],
  }),
  component: HomePage,
});

const stats = [
  { value: "87 %", label: "des demandes reçoivent une orientation en moins de 15 minutes" },
  { value: "62 %", label: "des utilisateurs évitent un déplacement inutile" },
  { value: "24", label: "villages couverts dans la région de Bambey" },
];

function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-primary/5 via-background to-accent/5" />
        <div className="absolute top-20 -right-20 -z-10 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute bottom-0 -left-20 -z-10 h-72 w-72 rounded-full bg-accent/10 blur-3xl" />

        <div className="mx-auto max-w-6xl px-4 md:px-6 py-16 md:py-28">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              Disponible dans 24 villages
            </span>
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-foreground leading-[1.05]">
              Accédez rapidement à une <span className="text-primary">orientation médicale</span> fiable
            </h1>
            <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-2xl">
              Une solution adaptée aux zones rurales, même avec une connexion limitée.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Link
                to="/contact"
                className="inline-flex items-center justify-center px-6 py-3.5 rounded-lg bg-primary text-primary-foreground font-semibold shadow-[var(--shadow-soft)] hover:bg-primary/90 transition-all hover:-translate-y-0.5"
              >
                Demander une orientation
              </Link>
              <Link
                to="/services"
                className="inline-flex items-center justify-center px-6 py-3.5 rounded-lg bg-background border-2 border-primary text-primary font-semibold hover:bg-primary/5 transition-colors"
              >
                Trouver un relais santé
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 md:py-20 bg-secondary/30 border-y border-border">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-12">Un impact mesurable</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {stats.map((s) => (
              <div
                key={s.label}
                className="bg-card border border-border rounded-2xl p-8 text-center shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-soft)] transition-shadow"
              >
                <div className="text-5xl md:text-6xl font-extrabold text-primary mb-3">{s.value}</div>
                <p className="text-muted-foreground leading-relaxed">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-4xl px-4 md:px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Besoin d'une orientation maintenant ?</h2>
          <p className="text-muted-foreground text-lg mb-8">Notre équipe répond en moyenne en moins de 15 minutes.</p>
          <Link
            to="/contact"
            className="inline-flex items-center justify-center px-6 py-3.5 rounded-lg bg-accent text-accent-foreground font-semibold hover:bg-accent/90 transition-colors"
          >
            Contacter MediLink
          </Link>
        </div>
      </section>
    </>
  );
}

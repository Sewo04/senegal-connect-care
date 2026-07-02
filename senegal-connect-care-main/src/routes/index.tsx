import { createFileRoute, Link } from "@tanstack/react-router";
import { Activity, Clock, MapPin, Users, Heart, ArrowRight } from "lucide-react";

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
  { 
    value: "87 %", 
    label: "des demandes reçoivent une orientation en moins de 15 minutes",
    icon: Clock,
    color: "text-teal-600"
  },
  { 
    value: "62 %", 
    label: "des utilisateurs évitent un déplacement inutile vers les centres urbains",
    icon: Heart,
    color: "text-rose-500"
  },
  { 
    value: "24", 
    label: "villages couverts dans la région de Bambey (Diourbel)",
    icon: MapPin,
    color: "text-sky-500"
  },
];

function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="position-relative overflow-hidden py-5 py-md-5 d-flex align-items-center min-vh-75 bg-white border-bottom">
        <div className="position-absolute top-0 start-0 w-100 h-100 bg-light opacity-50" style={{ zIndex: -2 }} />
        <div 
          className="position-absolute top-50 start-50 translate-middle rounded-full filter blur-3xl opacity-10" 
          style={{ width: "600px", height: "600px", background: "radial-gradient(circle, var(--color-primary) 0%, var(--color-accent) 100%)", zIndex: -1 }} 
        />

        <div className="container py-5 medi-animate-in">
          <div className="row align-items-center g-5">
            <div className="col-12 col-lg-7">
              <span className="badge bg-teal-100 text-teal-800 rounded-pill px-3 py-2 fs-7 fw-semibold mb-4 d-inline-flex align-items-center gap-2">
                <span className="d-inline-block w-2 h-2 rounded-circle bg-teal-600 animate-pulse" />
                Déploiement en cours : 24 villages couverts
              </span>
              <h1 className="display-4 fw-extrabold tracking-tight text-dark mb-4 lh-sm">
                Accédez rapidement à une <br />
                <span className="text-teal-600 position-relative">
                  orientation médicale
                </span> fiable
              </h1>
              <p className="lead text-muted mb-4 max-w-2xl">
                Une solution innovante d'orientation clinique conçue spécifiquement pour les zones rurales du Sénégal, fonctionnant même avec une connectivité limitée.
              </p>
              <div className="d-flex flex-column flex-sm-row gap-3">
                <Link
                  to="/contact"
                  className="btn btn-teal btn-lg px-4 py-3 fw-semibold shadow-sm d-inline-flex align-items-center justify-content-center gap-2 rounded-3 text-white"
                  style={{ background: "var(--color-primary)", border: "none" }}
                >
                  <Activity size={18} />
                  Demander une orientation
                </Link>
                <Link
                  to="/services"
                  className="btn btn-outline-teal btn-lg px-4 py-3 fw-semibold d-inline-flex align-items-center justify-content-center gap-2 rounded-3 border-2"
                  style={{ borderColor: "var(--color-primary)", color: "var(--color-primary)" }}
                >
                  Trouver un relais santé
                  <ArrowRight size={18} />
                </Link>
              </div>
            </div>
            <div className="col-12 col-lg-5 text-center d-none d-lg-block">
              <div className="position-relative d-inline-block">
                <div className="position-absolute translate-middle-x bg-teal-100 rounded-circle filter blur-2xl opacity-40" style={{ width: "350px", height: "350px", zIndex: -1, top: "10%", left: "50%" }} />
                <div className="medilink-card border-0 shadow-lg p-4 rounded-4 bg-white" style={{ maxWidth: "380px" }}>
                  <div className="d-flex align-items-center gap-3 mb-4">
                    <div className="bg-teal-50 text-teal-600 p-3 rounded-3">
                      <Activity size={32} />
                    </div>
                    <div className="text-start">
                      <h3 className="h6 fw-bold mb-0">MediLink IA</h3>
                      <span className="badge bg-success-subtle text-success border border-success-subtle rounded-pill small">En ligne</span>
                    </div>
                  </div>
                  <div className="p-3 bg-light rounded-3 text-start small text-muted mb-3 border">
                    "Bonjour, décrivez vos symptômes ci-dessous pour obtenir une orientation rapide vers le bon poste de santé."
                  </div>
                  <div className="d-grid">
                    <Link to="/services" className="btn btn-teal text-white w-100 py-2 rounded-3" style={{ background: "var(--color-primary)", border: "none" }}>
                      Essayer le conseiller IA
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-5 bg-light border-bottom">
        <div className="container py-4">
          <div className="text-center mb-5 medi-animate-in medi-delay-1">
            <h2 className="fw-bold text-dark mb-3">Un impact concret et mesurable</h2>
            <p className="text-muted max-w-2xl mx-auto">
              Notre réseau de relais santé et notre outil d'orientation simplifient l'accès aux soins dans la région de Diourbel.
            </p>
          </div>
          <div className="row g-4 medi-animate-in medi-delay-2">
            {stats.map((s, idx) => {
              const Icon = s.icon;
              return (
                <div key={idx} className="col-12 col-md-4">
                  <div className="medilink-card border border-light p-4 text-center bg-white h-100 shadow-sm d-flex flex-column align-items-center justify-content-center">
                    <div className={`p-3 rounded-circle bg-light mb-3 ${s.color}`}>
                      <Icon size={32} />
                    </div>
                    <div className="display-5 fw-extrabold text-dark mb-2">{s.value}</div>
                    <p className="text-muted small mb-0 px-2">{s.label}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-5 bg-white position-relative overflow-hidden">
        <div className="container py-5 text-center medi-animate-in medi-delay-3">
          <div className="max-w-3xl mx-auto p-4 rounded-4 bg-teal-50 border border-teal-100">
            <h2 className="fw-extrabold text-dark mb-3">Besoin d'une orientation immédiate ?</h2>
            <p className="text-muted lead mb-4">
              Notre équipe d'agents communautaires et notre système automatisé répondent en moyenne en moins de 15 minutes.
            </p>
            <Link
              to="/contact"
              className="btn btn-teal btn-lg px-5 py-3 fw-bold shadow text-white rounded-3"
              style={{ background: "var(--color-primary)", border: "none" }}
            >
              Contacter MediLink
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}


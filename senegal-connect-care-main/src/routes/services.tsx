import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import { Brain, Copy, Check, CheckCircle2, AlertTriangle, Activity, MapPin, Clock, ArrowRight, Mic, Sparkles } from "lucide-react";

import { QuickToast } from "../components/QuickToast";
import { runClinicalConsultation } from "../lib/api/dify.functions";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Services d'Orientation — MediLink" },
      {
        name: "description",
        content: "Découvrez les services d'orientation médicale, d'urgence et de relais santé proposés par MediLink.",
      },
      { property: "og:title", content: "Services d'Orientation — MediLink" },
      {
        property: "og:description",
        content: "Liste des services MediLink par zone et délai moyen.",
      },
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
  {
    name: "Orientation médicale rapide",
    zone: "Bakakak, Bambey",
    delay: "10 min",
    status: "Disponible",
    category: "Orientation médicale",
  },
  {
    name: "Appel d'urgence prioritaire",
    zone: "Bambey Centre",
    delay: "5 min",
    status: "Disponible",
    category: "Urgence",
  },
  {
    name: "Relais santé communautaire",
    zone: "Ndangalma",
    delay: "15 min",
    status: "Indisponible",
    category: "Relais santé",
  },
  {
    name: "Orientation vers poste de santé",
    zone: "Dinguiraye",
    delay: "12 min",
    status: "Disponible",
    category: "Orientation médicale",
  },
  {
    name: "Assistance faible connectivité",
    zone: "Lambaye",
    delay: "8 min",
    status: "Disponible",
    category: "Orientation médicale",
  },
  {
    name: "Suivi et orientation non urgente",
    zone: "Khourou Mbacké",
    delay: "20 min",
    status: "Disponible",
    category: "Relais santé",
  },
];

const filters = ["Tous", "Orientation médicale", "Urgence", "Relais santé"] as const;
type Filter = (typeof filters)[number];

type SpeechRecognitionLike = {
  lang?: string;
  continuous?: boolean;
  interimResults?: boolean;
  onresult: ((event: any) => void) | null;
  onerror: ((event: any) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

function ServicesPage() {
  const navigate = useNavigate();
  const [active, setActive] = useState<Filter>("Tous");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);

  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");

  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [speechUiError, setSpeechUiError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const visible = useMemo(
    () => (active === "Tous" ? services : services.filter((s) => s.category === active)),
    [active]
  );

  async function runConsult(text: string) {
    setCopyState("idle");
    if (!text.trim() || loading) return;

    setError(null);
    setResult(null);
    setLoading(true);

    try {
      const data = await runClinicalConsultation({ data: { query: text } });
      setResult(data.result);
    } catch (err: unknown) {
      console.error("Error invoking Dify server function:", err);
      setError("Service temporairement indisponible");
    } finally {
      setLoading(false);
    }
  }

  async function handleConsult(e: React.FormEvent) {
    e.preventDefault();
    await runConsult(query);
  }

  function ensureRecognition() {
    if (recognitionRef.current) return;

    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };

    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) {
      setSpeechSupported(false);
      return;
    }

    const rec = new SR();
    rec.lang = "fr-FR";
    rec.continuous = false;
    rec.interimResults = true;

    rec.onresult = (event: any) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      const next = transcript.trim();
      if (next) setQuery(next);
    };

    rec.onerror = (event: any) => {
      setIsListening(false);
      const msg = event?.error
        ? `Erreur dictée: ${String(event.error)}`
        : "Erreur dictée vocale.";
      setSpeechUiError(msg);
      console.error("SpeechRecognition onerror", event);
    };

    rec.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = rec;
  }

  function startListening() {
    if (loading) return;

    setSpeechUiError(null);

    const w = window as unknown as {
      SpeechRecognition?: any;
      webkitSpeechRecognition?: any;
    };

    if (!window.isSecureContext) {
      setSpeechSupported(false);
      setSpeechUiError(
        "Dictée vocale indisponible : le navigateur exige un contexte sécurisé (HTTPS ou localhost)."
      );
      return;
    }

    const supported = Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
    setSpeechSupported(supported);
    if (!supported) {
      setSpeechUiError(
        "Dictée vocale non supportée par ce navigateur (SpeechRecognition manquant)."
      );
      return;
    }

    ensureRecognition();
    const rec = recognitionRef.current;
    if (!rec) return;

    try {
      setError(null);
      setResult(null);
      setIsListening(true);
      rec.start();
    } catch (e) {
      setIsListening(false);
      setSpeechUiError("Impossible de démarrer la dictée (permission ou état du micro). Réessayez.");
      console.error(e);
    }
  }

  return (
    <section className="py-5 bg-light">
      <div className="container py-4">
        <header className="mb-5 medi-animate-in">
          <h1 className="display-5 fw-extrabold text-dark mb-2">Nos Services d'Orientation</h1>
          <p className="lead text-muted max-w-2xl">
            Explorez les services cliniques disponibles dans votre zone et accédez à notre assistant d'orientation médical intelligent.
          </p>
        </header>

        {/* AI Consultation Panel */}
        <div className="medilink-card p-4 p-md-5 mb-5 bg-white border-0 shadow-sm medi-animate-in medi-delay-1">
          <div className="row g-4 align-items-center justify-content-between mb-4">
            <div className="col-12 col-md-7 text-start">
              <div className="d-flex align-items-center gap-2 mb-2">
                <span className="p-2 bg-teal-50 text-teal-600 rounded-3 d-inline-flex">
                  <Brain size={24} />
                </span>
                <h2 className="h4 fw-bold mb-0 text-dark">Assistant IA Clinique</h2>
              </div>
              <p className="text-muted small mb-0">
                Saisissez ou dictez vos symptômes ci-dessous pour obtenir des conseils instantanés d'orientation vers les postes communautaires locaux.
              </p>
            </div>

            {result && !loading && !error && (
              <div className="col-12 col-md-5 d-flex gap-2 justify-content-start justify-content-md-end flex-wrap">
                <button
                  type="button"
                  onClick={async () => {
                    if (!result) return;
                    setCopyState("idle");

                    try {
                      await navigator.clipboard.writeText(result);
                      setCopyState("copied");
                      window.setTimeout(() => setCopyState("idle"), 1500);
                    } catch {
                      setCopyState("error");
                      window.setTimeout(() => setCopyState("idle"), 2000);
                    }
                  }}
                  className="btn btn-outline-secondary btn-sm px-3 py-2 fw-semibold rounded-3 d-flex align-items-center gap-2"
                >
                  {copyState === "copied" ? (
                    <>
                      <Check size={16} className="text-success" />
                      Copié !
                    </>
                  ) : (
                    <>
                      <Copy size={16} />
                      Copier la réponse
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    navigate({
                      to: "/contact",
                      state: { message: result },
                    });
                  }}
                  className="btn btn-teal btn-sm px-3 py-2 fw-semibold rounded-3 d-flex align-items-center gap-2 text-white"
                  style={{ background: "var(--color-primary)", border: "none" }}
                >
                  Continuer vers contact
                  <ArrowRight size={16} />
                </button>
              </div>
            )}
          </div>

          <form onSubmit={handleConsult} className="space-y-4">
            <div className="position-relative">
              <textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Décrivez vos symptômes ou posez votre question médicale en français ou wolof (ex: J'ai de la fièvre et des maux de tête depuis ce matin)..."
                rows={4}
                className="form-control medilink-input rounded-4 p-3 pr-5 text-sm"
                disabled={loading}
                style={{ paddingRight: "3.5rem" }}
              />

              <div className="position-absolute end-0 top-0 mt-2 me-2">
                <button
                  type="button"
                  onClick={startListening}
                  disabled={loading || isListening}
                  className={`btn rounded-3 border-0 p-2 d-flex align-items-center justify-content-center transition-all ${
                    isListening
                      ? "bg-danger text-white mic-pulse"
                      : "bg-light text-muted hover-text-primary"
                  }`}
                  aria-label="Dictée Vocale"
                  title={speechSupported ? "Démarrer la dictée" : "Micro"}
                  style={{ width: "42px", height: "42px" }}
                >
                  <Mic size={20} />
                </button>
              </div>
            </div>

            <div className="d-flex align-items-center justify-content-between mt-3 flex-wrap gap-2">
              <button
                type="submit"
                disabled={loading || !query.trim()}
                className="btn btn-teal px-4 py-2.5 fw-bold text-white rounded-3 d-inline-flex align-items-center gap-2"
                style={{ background: "var(--color-primary)", border: "none" }}
              >
                {loading ? (
                  <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
                ) : (
                  <Sparkles size={16} />
                )}
                {loading ? "Analyse clinique..." : "Analyser ma situation"}
              </button>

              <span className="text-muted small">
                🛡️ Données anonymisées et sécurisées.
              </span>
            </div>
          </form>

          {speechUiError && (
            <div className="alert alert-danger rounded-3 mt-4 small border-0 bg-danger-subtle text-danger" role="alert">
              {speechUiError}
            </div>
          )}

          {error && (
            <div className="alert alert-danger rounded-3 mt-4 small border-0 bg-danger-subtle text-danger" role="alert">
              {error}
            </div>
          )}

          {(loading || result) && !error && (
            <div className="mt-4 p-4 rounded-4 bg-light border text-sm">
              {loading ? (
                <div className="d-flex align-items-center gap-3 text-muted">
                  <div className="spinner-border spinner-border-sm text-teal-600" role="status" />
                  Génération des recommandations cliniques de MediLink...
                </div>
              ) : (
                <div className="whitespace-pre-wrap text-dark lh-relaxed fs-6">
                  {result}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Filters & Navigation */}
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4 medi-animate-in medi-delay-2">
          <div className="d-flex flex-wrap gap-2">
            {filters.map((f) => {
              const isActive = active === f;
              return (
                <button
                  key={f}
                  onClick={() => setActive(f)}
                  className={`btn rounded-pill px-3 py-2 text-sm fw-semibold border transition-all ${
                    isActive
                      ? "bg-teal-600 border-teal-600 text-white shadow-sm"
                      : "bg-white border-light text-muted hover:border-teal-500 hover:text-teal-600"
                  }`}
                  style={isActive ? { background: "var(--color-primary)", borderColor: "var(--color-primary)" } : undefined}
                >
                  {f}
                </button>
              );
            })}
          </div>
        </div>

        {/* Stats Dashboard Dashboard */}
        {(() => {
          const total = visible.length;
          const available = visible.filter((s) => s.status === "Disponible").length;
          const unavailable = total - available;

          return (
            <div className="row g-3 mb-5 medi-animate-in medi-delay-2">
              <div className="col-12 col-md-4">
                <div className="dashboard-widget p-4 shadow-sm text-start bg-white d-flex align-items-center justify-content-between">
                  <div>
                    <span className="text-muted small fw-semibold">Services Répertoriés</span>
                    <h3 className="display-6 fw-extrabold text-dark mt-1 mb-0">{total}</h3>
                  </div>
                  <div className="p-3 bg-teal-50 text-teal-600 rounded-4">
                    <Activity size={24} />
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-4">
                <div className="dashboard-widget p-4 shadow-sm text-start bg-white d-flex align-items-center justify-content-between" style={{ borderLeft: "4px solid var(--color-success)" }}>
                  <div>
                    <span className="text-success small fw-semibold">Opérationnels</span>
                    <h3 className="display-6 fw-extrabold text-success mt-1 mb-0">{available}</h3>
                  </div>
                  <div className="p-3 bg-success-subtle text-success rounded-4">
                    <CheckCircle2 size={24} />
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-4">
                <div className="dashboard-widget p-4 shadow-sm text-start bg-white d-flex align-items-center justify-content-between" style={{ borderLeft: "4px solid var(--color-muted-foreground)" }}>
                  <div>
                    <span className="text-muted small fw-semibold">Indisponibles</span>
                    <h3 className="display-6 fw-extrabold text-muted-foreground mt-1 mb-0">{unavailable}</h3>
                  </div>
                  <div className="p-3 bg-light text-muted rounded-4">
                    <AlertTriangle size={24} />
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Services Cards Grid */}
        <div className="row g-4 medi-animate-in medi-delay-3">
          {visible.map((s) => {
            let catClass = "card-cat-orientation";
            if (s.category === "Urgence") catClass = "card-cat-urgence";
            if (s.category === "Relais santé") catClass = "card-cat-relais";

            return (
              <div key={s.name} className="col-12 col-md-6 col-lg-4">
                <div className={`medilink-card bg-white p-4 h-100 d-flex flex-column justify-content-between shadow-sm ${catClass}`}>
                  <div>
                    <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
                      <div>
                        <span className="badge bg-light text-muted rounded-pill px-2.5 py-1 small fw-semibold border mb-2 d-inline-block">
                          {s.category}
                        </span>
                        <h3 className="h6 fw-bold text-dark mb-0 lh-base">{s.name}</h3>
                      </div>
                      <StatusBadge status={s.status} />
                    </div>

                    <div className="py-2 border-top border-bottom my-3">
                      <div className="d-flex align-items-center justify-content-between mb-2 small">
                        <span className="text-muted d-flex align-items-center gap-1">
                          <MapPin size={14} className="text-teal-600" />
                          Zone
                        </span>
                        <span className="fw-semibold text-dark">{s.zone}</span>
                      </div>
                      <div className="d-flex align-items-center justify-content-between small">
                        <span className="text-muted d-flex align-items-center gap-1">
                          <Clock size={14} className="text-teal-600" />
                          Délai moyen
                        </span>
                        <span className="fw-semibold text-dark">{s.delay}</span>
                      </div>
                    </div>
                  </div>

                  <div className="d-flex align-items-center justify-content-between mt-3">
                    <span className="text-muted small text-opacity-75">Mise à jour: Récente</span>
                    <button
                      type="button"
                      disabled={s.status === "Indisponible"}
                      className={`btn btn-sm rounded-pill px-3 py-1.5 fw-semibold transition-all ${
                        s.status === "Indisponible"
                          ? "btn-light text-muted"
                          : "btn-outline-teal"
                      }`}
                      style={s.status !== "Indisponible" ? { color: "var(--color-primary)", borderColor: "var(--color-primary)" } : undefined}
                      onClick={() => {
                        navigate({
                          to: "/contact",
                          state: {
                            message: `Je souhaite être orienté pour le service : ${s.name} à ${s.zone}.`,
                          } as any,
                        });
                      }}
                    >
                      Demander
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {visible.length === 0 && (
          <div className="text-center py-5 bg-white rounded-4 border shadow-sm mt-4">
            <AlertTriangle className="text-muted mb-2" size={32} />
            <p className="text-muted mb-0">
              Aucun service ne correspond à cette catégorie actuellement.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

function StatusBadge({ status }: { status: Status }) {
  const ok = status === "Disponible";
  return (
    <span
      className={`inline-flex align-items-center gap-1.5 px-2.5 py-1 rounded-pill text-xs fw-bold ${
        ok ? "bg-success-subtle text-success border border-success-subtle" : "bg-light text-muted border"
      }`}
    >
      <span 
        className={`d-inline-block rounded-circle ${ok ? "bg-success" : "bg-secondary"} ${ok ? "animate-pulse" : ""}`} 
        style={{ width: "6px", height: "6px" }} 
      />
      {status}
    </span>
  );
}

import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { z } from "zod";
import { Compass, Mail, Phone, Clock, Send, MapPin, User, CheckCircle2, MessageSquare, AlertCircle } from "lucide-react";

import { QuickToast } from "../components/QuickToast";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact & Orientation — MediLink" },
      { name: "description", content: "Contactez MediLink pour une orientation médicale ou pour rejoindre notre réseau de relais santé au Sénégal." },
      { property: "og:title", content: "Contact & Orientation — MediLink" },
      { property: "og:description", content: "Écrivez-nous depuis Bambey, région de Diourbel, Sénégal." },
    ],
  }),
  component: ContactPage,
});

const schema = z.object({
  name: z.string().trim().min(2, "Nom trop court").max(100),
  email: z.string().trim().email("E-mail invalide").max(255),
  phone: z.string().trim().min(6, "Téléphone invalide").max(30),
  message: z.string().trim().min(10, "Message trop court").max(1000),
});

function ContactPage() {
  const navigate = useNavigate();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Pre-fill message from navigation state
  useEffect(() => {
    const state = (navigate as any)?.state as { message?: string } | undefined;
    const message = state?.message;
    if (!message) return;

    const el = document.getElementById("message") as HTMLTextAreaElement | null;
    if (!el) return;
    el.value = message;
    el.dispatchEvent(new Event("input", { bubbles: true }));
    setToastMessage("Message pré-rempli depuis la consultation.");
  }, [navigate]);

  const templates = useMemo(
    () => [
      {
        key: "fièvre",
        label: "Fièvre",
        value: "Je pense avoir de la fièvre. J’ai commencé aujourd’hui. Je ressens : frissons, chaleur, fatigue. Merci de me guider.",
      },
      {
        key: "douleur",
        label: "Douleur",
        value: "J’ai une douleur. Localisation : ____. Intensité : __/10. Depuis : ____. Je cherche une orientation médicale.",
      },
      {
        key: "respiration",
        label: "Respiration difficile",
        value: "J’ai des difficultés à respirer. Symptômes : essoufflement, respiration rapide, fatigue. Depuis : ____. Besoin d’urgence.",
      },
      {
        key: "urgent",
        label: "Cas urgent",
        value: "Cas urgent : je nécessite une prise en charge rapide. Symptômes : ____. Depuis : ____. Merci de contacter un relais santé immédiatement.",
      },
    ],
    []
  );

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    if (submitting) return;
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const parsed = schema.safeParse(Object.fromEntries(form));
    if (!parsed.success) {
      const out: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const k = issue.path[0];
        if (typeof k === "string") out[k] = issue.message;
      }
      setErrors(out);
      return;
    }
    setErrors({});
    setSubmitting(true);

    // Simulation d’envoi (pas de backend côté projet)
    await new Promise((r) => setTimeout(r, 2000));

    setSent(true);
    setSubmitting(false);
    e.currentTarget.reset();
  }

  return (
    <section className="py-5 bg-light">
      <div className="container py-4">
        <header className="mb-5 medi-animate-in">
          <h1 className="display-5 fw-extrabold text-dark mb-2">Demander une Orientation</h1>
          <p className="lead text-muted max-w-2xl">
            Remplissez ce formulaire pour entrer en contact avec notre réseau d'agents de santé communautaires dans la zone de Bambey.
          </p>
        </header>

        <div className="row g-4 medi-animate-in medi-delay-1">
          <div className="col-12 col-lg-8">
            <form
              onSubmit={handleSubmit}
              className="medilink-card p-4 p-md-5 bg-white border-0 shadow-sm space-y-4"
              noValidate
            >
              <div className="p-4 bg-light rounded-4 border border-light">
                <div className="d-flex align-items-center gap-2 mb-2">
                  <span className="p-2 bg-teal-50 text-teal-600 rounded-3 d-inline-flex">
                    <Compass size={20} />
                  </span>
                  <h2 className="h6 fw-bold mb-0 text-dark">Géolocalisation (Optionnel)</h2>
                </div>
                <p className="text-muted small mb-3">
                  Partagez votre position géographique pour nous aider à vous orienter vers la structure de santé la plus proche.
                </p>

                <GeoSelector />
              </div>

              <div className="row g-3">
                <div className="col-12 col-md-6">
                  <Field label="Nom complet" name="name" icon={User} error={errors.name} placeholder="Saliou Diop" />
                </div>
                <div className="col-12 col-md-6">
                  <Field label="Téléphone" name="phone" type="tel" icon={Phone} error={errors.phone} placeholder="+221 77 000 00 00" />
                </div>
                <div className="col-12">
                  <Field label="Adresse e-mail" name="email" type="email" icon={Mail} error={errors.email} placeholder="saliou@example.com" />
                </div>
              </div>

              <div>
                <label htmlFor="message" className="form-label fw-semibold text-dark mb-1.5 d-flex align-items-center gap-2 small">
                  <MessageSquare size={16} className="text-teal-600" />
                  Symptômes ou Motif de votre message
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  placeholder="Décrivez vos symptômes en quelques mots, leur durée et l'intensité de la douleur..."
                  className={`form-control medilink-input rounded-3 p-3 text-sm ${errors.message ? "is-invalid" : ""}`}
                />

                {/* Templates */}
                <div className="mt-3">
                  <span className="text-muted small fw-semibold d-block mb-2">Modèles de message rapides :</span>
                  <div className="d-flex flex-wrap gap-2">
                    {templates.map((t) => (
                      <button
                        key={t.key}
                        type="button"
                        className="btn btn-sm btn-outline-teal px-3 py-1.5 rounded-pill fw-semibold"
                        style={{ color: "var(--color-primary)", borderColor: "var(--color-primary)" }}
                        onClick={() => {
                          const el = document.getElementById("message") as HTMLTextAreaElement | null;
                          if (!el) return;
                          el.value = t.value;
                          el.dispatchEvent(new Event("input", { bubbles: true }));
                          setToastMessage(`Message pré-rempli : ${t.label}`);
                        }}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>
                {errors.message && (
                  <div className="text-danger small d-flex align-items-center gap-1 mt-2">
                    <AlertCircle size={14} />
                    {errors.message}
                  </div>
                )}

                {/* Hidden geo fields */}
                <input type="hidden" name="latitude" />
                <input type="hidden" name="longitude" />
              </div>

              <div className="pt-3 border-top mt-4 text-start">
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-teal btn-lg px-5 py-3 fw-bold text-white rounded-3 d-inline-flex align-items-center gap-2"
                  style={{ background: "var(--color-primary)", border: "none" }}
                >
                  {submitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
                      Envoi de la demande...
                    </>
                  ) : (
                    <>
                      <Send size={18} />
                      Envoyer ma demande d'orientation
                    </>
                  )}
                </button>
              </div>

              {sent && (
                <div className="alert alert-success rounded-4 border-0 p-4 mt-4 d-flex align-items-start gap-3 bg-success-subtle text-success" role="alert">
                  <CheckCircle2 size={24} className="flex-shrink-0" />
                  <div>
                    <h4 className="alert-heading fw-bold mb-1 h6">Demande envoyée avec succès !</h4>
                    <p className="mb-0 small text-success">
                      Merci. Votre demande d'orientation clinique a été reçue. Un agent de notre relais communautaire à Bambey vous contactera sous 15 minutes.
                    </p>
                  </div>
                </div>
              )}

              {toastMessage && <QuickToast message={toastMessage} />}
            </form>
          </div>

          <div className="col-12 col-lg-4">
            <aside className="d-flex flex-column gap-4">
              <div className="medilink-card border-0 p-4 text-white rounded-4 shadow-sm" style={{ background: "linear-gradient(135deg, var(--color-primary) 0%, var(--color-secondary) 100%)" }}>
                <span className="p-3 bg-white bg-opacity-15 rounded-3 d-inline-flex mb-3">
                  <StethoscopeIcon size={32} />
                </span>
                <h3 className="h5 fw-bold mb-2">MediLink Sénégal</h3>
                <address className="not-italic small mb-0 lh-lg opacity-90 d-flex flex-column gap-1">
                  <span className="d-flex align-items-center gap-2">
                    <MapPin size={16} />
                    Région de Diourbel, Bambey, Sénégal
                  </span>
                  <span className="d-flex align-items-center gap-2 mt-1">
                    <Clock size={16} />
                    Support clinique 24h/24 & 7j/7
                  </span>
                </address>
              </div>

              <div className="medilink-card border-light bg-white p-4 rounded-4 shadow-sm">
                <h3 className="h6 fw-bold text-dark mb-3">Informations de contact</h3>
                <ul className="list-unstyled space-y-3 mb-0 small">
                  <li className="d-flex align-items-center gap-2.5 text-muted">
                    <Mail size={16} className="text-teal-600" />
                    <a href="mailto:contact@medilink.sn" className="text-decoration-none text-muted hover-text-primary">
                      contact@medilink.sn
                    </a>
                  </li>
                  <li className="d-flex align-items-center gap-2.5 text-muted">
                    <Clock size={16} className="text-teal-600" />
                    Délai de réponse : &lt; 15 min
                  </li>
                  <li className="d-flex align-items-center gap-2.5 text-muted mt-2 pt-2 border-top">
                    <span>💡</span>
                    <span>Les informations médicales sont transmises de manière sécurisée sous secret médical.</span>
                  </li>
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}

function StethoscopeIcon({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4.5 16.5c-1.5 1.26-2.5 3.19-2.5 5.5h20c0-2.31-1-4.24-2.5-5.5" />
      <circle cx="12" cy="11" r="5" />
      <path d="M12 2v4" />
      <path d="M9 4h6" />
    </svg>
  );
}

function GeoSelector() {
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error" | "unsupported">("idle");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);

  // Keep hidden fields in sync
  useEffect(() => {
    const latInput = document.querySelector<HTMLInputElement>('input[name="latitude"]');
    const lngInput = document.querySelector<HTMLInputElement>('input[name="longitude"]');

    if (latInput) latInput.value = coords ? String(coords.lat) : "";
    if (lngInput) lngInput.value = coords ? String(coords.lng) : "";
  }, [coords]);

  async function handleUseMyPosition() {
    if (!navigator.geolocation) {
      setStatus("unsupported");
      return;
    }

    setStatus("loading");

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setStatus("ready");
      },
      () => {
        setStatus("error");
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }

  return (
    <div className="mt-3 space-y-3">
      <div className="d-flex flex-wrap align-items-center gap-3">
        <button
          type="button"
          onClick={handleUseMyPosition}
          disabled={status === "loading"}
          className="btn btn-outline-teal btn-sm px-4 py-2 fw-semibold rounded-3 d-inline-flex align-items-center gap-2"
          style={{ color: "var(--color-primary)", borderColor: "var(--color-primary)" }}
        >
          {status === "loading" ? (
            <>
              <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
              Récupération...
            </>
          ) : (
            <>
              <Compass size={16} />
              Partager ma position GPS
            </>
          )}
        </button>

        {status === "ready" && coords && (
          <span className="text-success small fw-semibold d-inline-flex align-items-center gap-1">
            <CheckCircle2 size={16} />
            Coordonnées : {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
          </span>
        )}
      </div>

      {status === "unsupported" && (
        <div className="text-danger small mt-2 d-flex align-items-center gap-1">
          <AlertCircle size={14} />
          Géolocalisation non prise en charge par votre navigateur.
        </div>
      )}

      {status === "error" && (
        <div className="text-danger small mt-2 d-flex align-items-center gap-1">
          <AlertCircle size={14} />
          Impossible d'accéder à votre position. Veuillez vérifier vos autorisations.
        </div>
      )}

      <div className="mt-4 p-3 rounded-4 bg-light border border-light">
        <div className="d-flex align-items-center gap-2 mb-3">
          <span className="d-inline-flex p-1.5 bg-teal-50 text-teal-600 rounded-3">
            <MapPin size={16} />
          </span>
          <span className="fw-semibold small text-dark">Zone Couverte (Sénégal)</span>
        </div>

        <div className="rounded-3 overflow-hidden border shadow-sm">
          <iframe
            title="Carte du Sénégal"
            width="100%"
            height="220"
            style={{ border: 0 }}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            src="https://www.openstreetmap.org/export/embed.html?bbox=-17.5%2C12.0%2C-12.0%2C16.8&amp;layer=mapnik&amp;marker=14.7%2C-17.3"
          />
        </div>
      </div>
    </div>
  );
}

interface FieldProps {
  label: string;
  name: string;
  type?: string;
  error?: string;
  placeholder?: string;
  icon: React.ComponentType<{ size: number; className?: string }>;
}

function Field({ label, name, type = "text", error, placeholder, icon: Icon }: FieldProps) {
  return (
    <div>
      <label htmlFor={name} className="form-label fw-semibold text-dark mb-1.5 d-flex align-items-center gap-2 small">
        <Icon size={16} className="text-teal-600" />
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        className={`form-control medilink-input rounded-3 px-3 py-2.5 text-sm ${error ? "is-invalid" : ""}`}
      />
      {error && (
        <div className="text-danger small d-flex align-items-center gap-1 mt-1">
          <AlertCircle size={14} />
          {error}
        </div>
      )}
    </div>
  );
}

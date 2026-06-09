import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { z } from "zod";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — MediLink" },
      { name: "description", content: "Contactez MediLink pour une orientation médicale ou pour rejoindre notre réseau de relais santé au Sénégal." },
      { property: "og:title", content: "Contact — MediLink" },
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
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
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
    setSent(true);
    e.currentTarget.reset();
  }

  return (
    <section className="py-12 md:py-20">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <header className="mb-10 md:mb-12 max-w-2xl">
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">Contactez MediLink</h1>
          <p className="mt-3 text-muted-foreground text-lg">
            Une question, une demande d'orientation, ou envie de rejoindre notre réseau ? Écrivez-nous.
          </p>
        </header>

        <div className="grid md:grid-cols-3 gap-8 md:gap-10">
          <form
            onSubmit={handleSubmit}
            className="md:col-span-2 bg-card border border-border rounded-2xl p-6 md:p-8 shadow-[var(--shadow-card)] space-y-5"
            noValidate
          >
            <Field label="Nom complet" name="name" error={errors.name} />
            <Field label="E-mail" name="email" type="email" error={errors.email} />
            <Field label="Téléphone" name="phone" type="tel" error={errors.phone} />
            <div>
              <label htmlFor="message" className="block text-sm font-medium mb-1.5">Message</label>
              <textarea
                id="message"
                name="message"
                rows={5}
                className="w-full px-4 py-2.5 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring focus:border-primary transition resize-y"
              />
              {errors.message && <p className="mt-1 text-sm text-destructive">{errors.message}</p>}
            </div>

            <button
              type="submit"
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 rounded-lg bg-primary text-primary-foreground font-semibold shadow-[var(--shadow-soft)] hover:bg-primary/90 transition-all hover:-translate-y-0.5"
            >
              Envoyer le message
            </button>

            {sent && (
              <div role="status" className="rounded-lg bg-success/10 text-success border border-success/20 px-4 py-3 text-sm font-medium">
                Merci, votre message a bien été envoyé. Nous revenons vers vous rapidement.
              </div>
            )}
          </form>

          <aside className="space-y-6">
            <div className="bg-primary text-primary-foreground rounded-2xl p-6 shadow-[var(--shadow-soft)]">
              <div className="text-3xl mb-3" aria-hidden>🩺</div>
              <h2 className="font-bold text-lg mb-2">MediLink Sénégal</h2>
              <address className="not-italic text-sm/relaxed opacity-90">
                Bambey,<br />
                Région de Diourbel,<br />
                Sénégal
              </address>
            </div>
            <div className="bg-card border border-border rounded-2xl p-6">
              <h3 className="font-semibold mb-3">Nous joindre</h3>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2 text-muted-foreground">
                  <span className="text-accent">✉</span>
                  <a href="mailto:contact@medilink.sn" className="hover:text-primary">contact@medilink.sn</a>
                </li>
                <li className="flex items-center gap-2 text-muted-foreground">
                  <span className="text-accent">⏱</span>
                  Réponse en moins de 15 min
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

function Field({ label, name, type = "text", error }: { label: string; name: string; type?: string; error?: string }) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium mb-1.5">{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        className="w-full px-4 py-2.5 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring focus:border-primary transition"
      />
      {error && <p className="mt-1 text-sm text-destructive">{error}</p>}
    </div>
  );
}

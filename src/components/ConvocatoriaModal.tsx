import { useEffect, useRef, useState } from "react";
import { useForm } from "@formspree/react";
import { Link } from "@tanstack/react-router";
import { Send, X } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { LANGS } from "@/i18n/translations";
import { useConfirmedLead } from "@/lib/use-confirmed-lead";
import {
  CONVOCATORIA_PLAZAS_RESTANTES,
  CONVOCATORIA_PLAZAS_TOTALES,
  isConvocatoriaActive,
} from "@/lib/convocatoria";

const SESSION_KEY = "clab-convocatoria-2026-12-07-v2-mostrada";

const inputClass =
  "w-full border-b border-foreground/30 bg-transparent py-2.5 font-semibold text-foreground outline-none transition-colors focus:border-foreground";

type CampaignFields = {
  name: string;
  email: string;
  phone: string;
  project: string;
  type: string;
  location: string;
  social: string;
  goal: string;
  publisher: string;
};

type CampaignCopy = {
  title: string;
  subtitle: string;
  text: string;
  price: string;
  details: string;
  note: string;
  spots: string;
  button: string;
  close: string;
  submit: string;
  success: string;
  fields: CampaignFields;
  projectTypes: string[];
  consentCase: string;
  privacyBefore: string;
  privacyLink: string;
};

export function ConvocatoriaModal() {
  const { lang, setLang, t } = useI18n();
  const copy = t<CampaignCopy>("convocatoria");
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<"offer" | "form">("offer");
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [state, handleSubmit] = useForm(
    (import.meta.env.VITE_FORMSPREE_ID as string) || "mlgvddrz",
  );
  const submitWithLead = useConfirmedLead(state.succeeded, handleSubmit);

  useEffect(() => {
    if (!isConvocatoriaActive()) return;

    try {
      if (sessionStorage.getItem(SESSION_KEY)) return;
    } catch {
      // Si el navegador bloquea sessionStorage, el temporizador sigue limitado a este montaje.
    }

    const timer = window.setTimeout(() => {
      if (!isConvocatoriaActive()) return;
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        // El aviso funciona igual aunque el navegador no permita almacenamiento.
      }
      setOpen(true);
    }, 4000);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]):not([tabindex="-1"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      previouslyFocused?.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => {
      if (step === "form") {
        document.getElementById("convocatoria-nombre")?.focus();
      } else {
        closeRef.current?.focus();
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [open, step]);

  if (!open || !isConvocatoriaActive()) return null;

  const close = () => setOpen(false);
  const spots = copy.spots
    .replace("{count}", String(CONVOCATORIA_PLAZAS_RESTANTES))
    .replace("{total}", String(CONVOCATORIA_PLAZAS_TOTALES));

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-foreground/70 p-4 md:p-8"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="convocatoria-titulo"
        className={`relative max-h-[90dvh] w-full overflow-y-auto border border-foreground/15 bg-background text-foreground shadow-2xl ${
          step === "offer" ? "max-w-xl" : "max-w-3xl"
        }`}
      >
        <div
          role="group"
          aria-label={t<string>("a11y.language")}
          className="absolute left-4 top-4 z-10 flex border border-foreground/20"
        >
          {LANGS.map((language) => (
            <button
              key={language.code}
              type="button"
              onClick={() => setLang(language.code)}
              aria-pressed={lang === language.code}
              className={`h-10 px-3 text-[10px] font-bold uppercase tracking-widest transition-colors ${
                lang === language.code
                  ? "bg-foreground text-background"
                  : "bg-background text-foreground hover:bg-foreground/10"
              }`}
            >
              {language.label}
            </button>
          ))}
        </div>
        <button
          ref={closeRef}
          type="button"
          onClick={close}
          aria-label={copy.close}
          className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center border border-foreground/20 bg-background text-foreground transition-colors hover:bg-foreground hover:text-background"
        >
          <X size={20} aria-hidden="true" />
        </button>

        {step === "offer" ? (
          <div className="p-7 pt-16 md:p-10 md:pt-14">
            <h2
              id="convocatoria-titulo"
              className="pr-8 text-4xl font-bold uppercase tracking-tight md:text-5xl"
            >
              {copy.title}
            </h2>
            <p className="mt-4 text-lg font-semibold md:text-xl">{copy.subtitle}</p>
            <p className="mt-6 text-sm leading-relaxed text-foreground/70 md:text-base">
              {copy.text}
            </p>
            <p className="mt-8 text-3xl font-bold tracking-tight md:text-4xl">{copy.price}</p>
            <p className="mt-2 animate-pulse text-sm font-bold uppercase tracking-widest text-destructive">{spots}</p>
            <p className="mt-6 text-sm leading-relaxed">{copy.details}</p>
            <p className="mt-6 border-t border-foreground/15 pt-6 text-xs leading-relaxed text-foreground/60">
              {copy.note}
            </p>
            <button
              type="button"
              onClick={() => setStep("form")}
              className="mt-8 inline-flex w-full items-center justify-center gap-3 bg-foreground px-7 py-4 text-sm font-semibold uppercase tracking-widest text-background transition-opacity hover:opacity-90"
            >
              {copy.button}
            </button>
          </div>
        ) : (
          <div className="p-7 pt-16 md:p-10 md:pt-14">
            <h2
              id="convocatoria-titulo"
              className="pr-8 text-3xl font-bold uppercase tracking-tight md:text-4xl"
            >
              {copy.title}
            </h2>
            {state.succeeded ? (
              <p
                role="status"
                aria-live="polite"
                className="mt-10 text-xl font-semibold leading-relaxed md:text-2xl"
              >
                {copy.success}
              </p>
            ) : (
              <form onSubmit={submitWithLead} className="mt-8 grid gap-5 md:grid-cols-2">
                <input type="hidden" name="_subject" value="Convocatoria CLAB – Solicitud" />
                <div
                  aria-hidden="true"
                  className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden"
                >
                  <label>
                    No rellenar
                    <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" />
                  </label>
                </div>
                <Field id="convocatoria-nombre" label={copy.fields.name} required>
                  <input
                    id="convocatoria-nombre"
                    required
                    autoComplete="name"
                    name="nombre_y_apellidos"
                    type="text"
                    className={inputClass}
                  />
                </Field>
                <Field id="convocatoria-email" label={copy.fields.email} required>
                  <input
                    id="convocatoria-email"
                    required
                    autoComplete="email"
                    name="email"
                    type="email"
                    className={inputClass}
                  />
                </Field>
                <Field id="convocatoria-telefono" label={copy.fields.phone} required>
                  <input
                    id="convocatoria-telefono"
                    required
                    autoComplete="tel"
                    name="telefono_o_whatsapp"
                    type="tel"
                    className={inputClass}
                  />
                </Field>
                <Field id="convocatoria-proyecto" label={copy.fields.project} required>
                  <input
                    id="convocatoria-proyecto"
                    required
                    autoComplete="organization"
                    name="nombre_del_proyecto"
                    type="text"
                    className={inputClass}
                  />
                </Field>
                <Field id="convocatoria-tipo" label={copy.fields.type} required>
                  <select
                    id="convocatoria-tipo"
                    required
                    name="tipo_de_proyecto"
                    defaultValue=""
                    className={`${inputClass} bg-background`}
                  >
                    <option value="" disabled>
                      —
                    </option>
                    {copy.projectTypes.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field id="convocatoria-ciudad" label={copy.fields.location} required>
                  <input
                    id="convocatoria-ciudad"
                    required
                    autoComplete="address-level2"
                    name="ciudad_y_pais"
                    type="text"
                    className={inputClass}
                  />
                </Field>
                <div className="md:col-span-2">
                  <Field id="convocatoria-social" label={copy.fields.social}>
                    <input
                      id="convocatoria-social"
                      autoComplete="url"
                      name="instagram_o_web"
                      type="text"
                      className={inputClass}
                    />
                  </Field>
                </div>
                <div className="md:col-span-2">
                  <Field id="convocatoria-objetivo" label={copy.fields.goal} required>
                    <textarea
                      id="convocatoria-objetivo"
                      required
                      name="objetivo_este_mes"
                      rows={3}
                      className={`${inputClass} resize-none`}
                    />
                  </Field>
                </div>
                <div className="md:col-span-2">
                  <Field id="convocatoria-responsable" label={copy.fields.publisher} required>
                    <textarea
                      id="convocatoria-responsable"
                      required
                      name="responsable_de_publicar"
                      rows={3}
                      className={`${inputClass} resize-none`}
                    />
                  </Field>
                </div>
                <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed md:col-span-2">
                  <input
                    required
                    type="checkbox"
                    name="aceptacion_caso_de_exito"
                    value="accepted"
                    className="mt-1 h-4 w-4 shrink-0 accent-current"
                  />
                  <span>{copy.consentCase}</span>
                </label>
                <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed md:col-span-2">
                  <input
                    required
                    type="checkbox"
                    name="aceptacion_politica_de_privacidad"
                    value="accepted"
                    className="mt-1 h-4 w-4 shrink-0 accent-current"
                  />
                  <span>
                    {copy.privacyBefore}
                    <Link
                      to="/privacidad"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(event) => event.stopPropagation()}
                      className="underline underline-offset-4"
                    >
                      {copy.privacyLink}
                    </Link>
                  </span>
                </label>
                <button
                  type="submit"
                  disabled={state.submitting}
                  aria-busy={state.submitting}
                  className="mt-2 inline-flex items-center justify-center gap-3 bg-foreground px-8 py-4 text-sm font-semibold uppercase tracking-widest text-background transition-opacity hover:opacity-90 disabled:opacity-60 md:col-span-2"
                >
                  {state.submitting ? (
                    t<string>("contacto.submitting")
                  ) : (
                    <>
                      {copy.submit} <Send size={16} aria-hidden="true" />
                    </>
                  )}
                </button>
                <div role="alert" aria-live="assertive" className="min-h-5 md:col-span-2">
                  {state.errors && (
                    <p className="text-sm text-destructive">{t<string>("contacto.error")}</p>
                  )}
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Field({
  id,
  label,
  required = false,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label htmlFor={id} className="flex flex-col gap-1">
      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-foreground/70">
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </span>
      {children}
    </label>
  );
}

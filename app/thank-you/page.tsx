import Link from "next/link";

const messages = {
  en: {
    label: "Request received",
    language: "Selected language: English",
    message:
      "Your request was received. A licensed advisor will review your answers and contact you shortly by phone, text, or email.",
    review: "A licensed advisor will review your answers.",
    contact: "Expect a call or text shortly.",
    note: "This is not a quote, enrollment approval, or guarantee of eligibility or savings.",
    demo: "Demo mode: this test submission did not require a live Supabase or Resend connection.",
    calendly: "Schedule a call",
    calendlyNote: "Calendly placeholder",
    back: "Back to form"
  },
  es: {
    label: "Solicitud recibida",
    language: "Idioma seleccionado: Español",
    message:
      "Su solicitud fue recibida. Un asesor autorizado revisará sus respuestas y se comunicará con usted pronto por teléfono, mensaje de texto o correo electrónico.",
    review: "Un asesor autorizado revisará sus respuestas.",
    contact: "Espere una llamada o mensaje de texto pronto.",
    note: "Esto no es una cotización, aprobación de inscripción ni garantía de elegibilidad o ahorros.",
    demo: "Modo demo: esta prueba no requirió una conexión activa de Supabase o Resend.",
    calendly: "Programar una llamada",
    calendlyNote: "Marcador de Calendly",
    back: "Volver al formulario"
  }
};

export default async function ThankYouPage({
  searchParams
}: {
  searchParams: Promise<{ lang?: string; demo?: string }>;
}) {
  const params = await searchParams;
  const lang = params.lang === "es" ? "es" : "en";
  const isDemo = params.demo === "1";
  const t = messages[lang];

  return (
    <main className="min-h-screen bg-paper px-5 py-10">
      <section className="mx-auto flex min-h-[70vh] max-w-4xl items-center">
        <div className="w-full rounded-lg bg-white p-8 shadow-panel md:p-12">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-moss">{t.label}</p>
          <h1 className="max-w-2xl text-3xl font-semibold text-ink md:text-4xl">{t.message}</h1>
          <div className="mt-6 grid gap-3 text-sm leading-6 text-stone-700 md:grid-cols-2">
            <div className="rounded-md border border-stone-200 p-4">{t.review}</div>
            <div className="rounded-md border border-stone-200 p-4">{t.contact}</div>
          </div>
          <p className="mt-5 max-w-2xl text-sm leading-6 text-stone-600">{t.note}</p>
          <p className="mt-3 text-sm font-semibold text-moss">{t.language}</p>
          {isDemo ? <p className="mt-3 rounded-md bg-mint p-3 text-sm font-semibold text-ink">{t.demo}</p> : null}
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              className="button-primary"
              href="https://calendly.com/your-calendar-placeholder"
              target="_blank"
              rel="noreferrer"
            >
              {t.calendly}
            </a>
            <Link className="button-secondary" href="/">{t.back}</Link>
          </div>
          <p className="mt-3 text-xs text-stone-500">{t.calendlyNote}</p>
        </div>
      </section>
    </main>
  );
}

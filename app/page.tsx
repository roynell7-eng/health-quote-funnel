"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";

const states = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA", "HI", "ID", "IL", "IN",
  "IA", "KS", "KY", "LA", "ME", "MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV",
  "NH", "NJ", "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC", "SD", "TN",
  "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY", "DC"
];

const initialForm = {
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
  zipCode: "",
  state: "",
  age: "",
  householdSize: "1",
  annualIncome: "",
  employmentStatus: "",
  currentCoverage: "",
  employerCoverageOffered: "unsure",
  preferredDoctors: "",
  prescriptions: "",
  preferredRoute: "unsure",
  wantsNationwidePpo: false,
  complexNeeds: false,
  tcpaConsent: false
};

type FormState = typeof initialForm;
type Language = "en" | "es";

const copy = {
  en: {
    lang: "Español",
    heroTitle: "Compare health coverage routes before you choose",
    heroBody:
      "Answer a few questions so a licensed advisor can review Marketplace, private PPO, and other options that may fit your situation.",
    badges: ["Takes less than 60 seconds", "No obligation", "Licensed advisor review"],
    start: "Start your review",
    step: "Step",
    of: "of",
    headings: ["Contact details", "Location and age", "Household profile", "Care preferences"],
    firstName: "First name",
    lastName: "Last name",
    phone: "Phone",
    email: "Email",
    zipCode: "ZIP code",
    state: "State",
    select: "Select",
    age: "Age",
    householdSize: "Household size",
    annualIncome: "Estimated annual income",
    employmentStatus: "Employment status",
    currentCoverage: "Current coverage",
    employerCoverage: "Is employer coverage offered?",
    preferredDoctors: "Preferred doctors",
    prescriptions: "Prescriptions",
    preferredRoute: "Preferred route",
    nationwide: "I prefer PPO or nationwide access if available.",
    complexNeeds: "I have medical or prescription needs that may require closer review.",
    consent:
      "I consent to be contacted by phone, text, or email by a licensed insurance advisor or partner at the number and email I provided, including by automated technology. Consent is not a condition of purchase.",
    consentLinks: "By submitting, I agree to the",
    and: "and",
    privacy: "Privacy Policy",
    terms: "Terms of Use",
    back: "Back",
    continue: "Continue",
    submitting: "Submitting securely...",
    submit: "Submit for licensed review",
    trustSubmit: "Secure review request. No obligation.",
    errors: {
      firstName: "Enter your first name.",
      lastName: "Enter your last name.",
      phone: "Enter a valid 10-digit phone number.",
      email: "Enter a valid email address.",
      zipCode: "Enter a valid 5-digit ZIP code.",
      state: "Select your state.",
      age: "Enter an age between 18 and 120.",
      householdSize: "Enter a household size between 1 and 20.",
      annualIncome: "Enter an estimated annual income.",
      employmentStatus: "Select your employment status.",
      currentCoverage: "Select your current coverage.",
      consent: "Please check the consent box before submitting.",
      submit: "Please check your details and try again."
    },
    sections: {
      forTitle: "Who this is for",
      forItems: [
        "People comparing Marketplace and private health coverage routes",
        "Self-employed workers, families, and people between jobs",
        "Anyone who wants advisor review before discussing options"
      ],
      compareTitle: "Marketplace vs Private PPO",
      marketplaceTitle: "Marketplace",
      marketplaceBody:
        "Marketplace plans may fit people who qualify for income-based subsidies or want ACA-compliant coverage through their state or federal Marketplace.",
      ppoTitle: "Private PPO",
      ppoBody:
        "Private PPO routes may appeal to higher-income, self-employed, or business-owner households that value broader provider access, subject to availability and eligibility.",
      faqTitle: "Common questions",
      faq: [
        ["Will I see prices here?", "No. This funnel collects information for a licensed advisor review."],
        ["Is this binding?", "No. Submitting the form does not require you to enroll or buy coverage."],
        ["Is this Healthcare.gov?", "No. This website is not affiliated with Healthcare.gov or any government agency."]
      ]
    }
  },
  es: {
    lang: "English",
    heroTitle: "Compare rutas de cobertura médica antes de elegir",
    heroBody:
      "Responda unas preguntas para que un asesor autorizado pueda revisar opciones del Marketplace, PPO privado y otras rutas que puedan ajustarse a su situación.",
    badges: ["Toma menos de 60 segundos", "Sin obligación", "Revisión por asesor autorizado"],
    start: "Comenzar revisión",
    step: "Paso",
    of: "de",
    headings: ["Datos de contacto", "Ubicación y edad", "Perfil del hogar", "Preferencias de atención"],
    firstName: "Nombre",
    lastName: "Apellido",
    phone: "Teléfono",
    email: "Correo electrónico",
    zipCode: "Código postal",
    state: "Estado",
    select: "Seleccione",
    age: "Edad",
    householdSize: "Tamaño del hogar",
    annualIncome: "Ingreso anual estimado",
    employmentStatus: "Situación laboral",
    currentCoverage: "Cobertura actual",
    employerCoverage: "¿Le ofrecen cobertura por empleador?",
    preferredDoctors: "Doctores preferidos",
    prescriptions: "Medicamentos recetados",
    preferredRoute: "Ruta preferida",
    nationwide: "Prefiero acceso PPO o nacional si está disponible.",
    complexNeeds: "Tengo necesidades médicas o recetas que pueden requerir revisión adicional.",
    consent:
      "Acepto ser contactado por teléfono, mensaje de texto o correo electrónico por un asesor de seguros autorizado o socio al número y correo que proporcioné, incluso mediante tecnología automatizada. El consentimiento no es una condición de compra.",
    consentLinks: "Al enviar, acepto la",
    and: "y",
    privacy: "Política de Privacidad",
    terms: "Términos de Uso",
    back: "Atrás",
    continue: "Continuar",
    submitting: "Enviando de forma segura...",
    submit: "Enviar para revisión autorizada",
    trustSubmit: "Solicitud segura. Sin obligación.",
    errors: {
      firstName: "Ingrese su nombre.",
      lastName: "Ingrese su apellido.",
      phone: "Ingrese un teléfono válido de 10 dígitos.",
      email: "Ingrese un correo electrónico válido.",
      zipCode: "Ingrese un código postal válido de 5 dígitos.",
      state: "Seleccione su estado.",
      age: "Ingrese una edad entre 18 y 120.",
      householdSize: "Ingrese un tamaño de hogar entre 1 y 20.",
      annualIncome: "Ingrese un ingreso anual estimado.",
      employmentStatus: "Seleccione su situación laboral.",
      currentCoverage: "Seleccione su cobertura actual.",
      consent: "Marque la casilla de consentimiento antes de enviar.",
      submit: "Revise sus datos e inténtelo de nuevo."
    },
    sections: {
      forTitle: "Para quién es",
      forItems: [
        "Personas que comparan rutas del Marketplace y cobertura médica privada",
        "Trabajadores independientes, familias y personas entre empleos",
        "Quienes desean revisión de un asesor antes de hablar de opciones"
      ],
      compareTitle: "Marketplace vs PPO privado",
      marketplaceTitle: "Marketplace",
      marketplaceBody:
        "Los planes del Marketplace pueden servir a personas que califican para subsidios basados en ingresos o desean cobertura ACA por medio del Marketplace estatal o federal.",
      ppoTitle: "PPO privado",
      ppoBody:
        "Las rutas PPO privadas pueden interesar a hogares con ingresos más altos, trabajadores independientes o dueños de negocios que valoran acceso más amplio a proveedores, sujeto a disponibilidad y elegibilidad.",
      faqTitle: "Preguntas frecuentes",
      faq: [
        ["¿Veré precios aquí?", "No. Este formulario recopila información para revisión de un asesor autorizado."],
        ["¿Esto me obliga a algo?", "No. Enviar el formulario no requiere inscripción ni compra de cobertura."],
        ["¿Este sitio es Healthcare.gov?", "No. Este sitio no está afiliado con Healthcare.gov ni con ninguna agencia gubernamental."]
      ]
    }
  }
};

const optionCopy = {
  employmentStatus: [
    ["employed", "Employed", "Empleado"],
    ["self_employed", "Self-employed", "Trabajador independiente"],
    ["business_owner", "Business owner", "Dueño de negocio"],
    ["unemployed", "Unemployed", "Desempleado"],
    ["retired", "Retired", "Jubilado"],
    ["student", "Student", "Estudiante"],
    ["other", "Other", "Otro"]
  ],
  currentCoverage: [
    ["none", "None", "Ninguna"],
    ["marketplace", "Marketplace", "Marketplace"],
    ["employer", "Employer", "Empleador"],
    ["medicaid", "Medicaid", "Medicaid"],
    ["medicare", "Medicare", "Medicare"],
    ["private", "Private", "Privada"],
    ["cobra", "COBRA", "COBRA"],
    ["other", "Other", "Otra"]
  ],
  employerCoverage: [
    ["yes_affordable", "Yes, and it seems affordable", "Sí, y parece asequible"],
    ["yes_not_affordable", "Yes, but it may not be affordable", "Sí, pero puede no ser asequible"],
    ["no", "No", "No"],
    ["unsure", "Unsure", "No estoy seguro"]
  ],
  preferredRoute: [
    ["marketplace", "Marketplace", "Marketplace"],
    ["private_ppo", "Private PPO", "PPO privado"],
    ["unsure", "Unsure", "No estoy seguro"]
  ]
};

function formatPhone(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 10);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

function collectTracking() {
  if (typeof window === "undefined") return { utm: {}, tracking: {} };

  const params = new URLSearchParams(window.location.search);
  const keys = ["gclid", "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
  const tracking = keys.reduce<Record<string, string>>((acc, key) => {
    acc[key] = params.get(key) || "";
    return acc;
  }, {});

  tracking.landing_page_url = window.location.href;
  tracking.referrer = document.referrer || "";
  tracking.timestamp = new Date().toISOString();
  tracking.user_agent = navigator.userAgent || "";

  return {
    tracking,
    utm: keys.reduce<Record<string, string>>((acc, key) => {
      if (tracking[key]) acc[key] = tracking[key];
      return acc;
    }, {})
  };
}

function fireConversion() {
  const adsId = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID;
  const label = process.env.NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_LABEL;
  const w = window as typeof window & {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  };

  if (w.dataLayer) w.dataLayer.push({ event: "lead_submit" });
  if (w.gtag && adsId && label) w.gtag("event", "conversion", { send_to: `${adsId}/${label}` });
  if (w.fbq) w.fbq("track", "Lead");
}

export default function Home() {
  const router = useRouter();
  const [language, setLanguage] = useState<Language>("en");
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const t = copy[language];
  const progress = useMemo(() => Math.round(((step + 1) / 4) * 100), [step]);

  function label(row: string[]) {
    return language === "en" ? row[1] : row[2];
  }

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function validateStep() {
    const e = t.errors;
    if (step === 0) {
      if (!form.firstName.trim()) return e.firstName;
      if (!form.lastName.trim()) return e.lastName;
      if (form.phone.replace(/\D/g, "").length !== 10) return e.phone;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return e.email;
    }
    if (step === 1) {
      if (!/^\d{5}$/.test(form.zipCode)) return e.zipCode;
      if (!form.state) return e.state;
      const age = Number(form.age);
      if (!age || age < 18 || age > 120) return e.age;
    }
    if (step === 2) {
      const size = Number(form.householdSize);
      if (!size || size < 1 || size > 20) return e.householdSize;
      if (form.annualIncome === "" || Number(form.annualIncome) < 0) return e.annualIncome;
      if (!form.employmentStatus) return e.employmentStatus;
      if (!form.currentCoverage) return e.currentCoverage;
    }
    return "";
  }

  function next() {
    const message = validateStep();
    if (message) {
      setError(message);
      return;
    }
    setError("");
    setStep((current) => Math.min(current + 1, 3));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const message = validateStep();
    if (message) {
      setError(message);
      return;
    }
    if (!form.tcpaConsent) {
      setError(t.errors.consent);
      return;
    }

    setIsSubmitting(true);
    const trackingData = collectTracking();
    const response = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        age: Number(form.age),
        householdSize: Number(form.householdSize),
        annualIncome: Number(form.annualIncome),
        ...trackingData
      })
    });
    setIsSubmitting(false);

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      setError(data.errors?.[0] || data.error || t.errors.submit);
      return;
    }

    const data = await response.json().catch(() => ({}));
    fireConversion();
    router.push(`/thank-you?lang=${language}${data.demo ? "&demo=1" : ""}`);
  }

  return (
    <main className="min-h-screen bg-paper">
      <section className="mx-auto grid max-w-6xl gap-8 px-5 py-6 md:grid-cols-[0.95fr_1.2fr] md:items-start md:py-10">
        <aside className="space-y-5 md:sticky md:top-6">
          <div className="overflow-hidden rounded-lg bg-ink shadow-panel">
            <Image
              className="aspect-[16/10] w-full object-cover md:aspect-[4/3]"
              src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80"
              alt="Licensed advisor reviewing health coverage details"
              width={1200}
              height={900}
              priority
            />
            <div className="border-t border-white/10 p-5 text-white md:p-6">
              <p className="text-sm font-semibold uppercase tracking-wide text-mint">{t.start}</p>
              <h1 className="mt-2 text-3xl font-semibold leading-tight md:text-4xl">{t.heroTitle}</h1>
              <p className="mt-4 text-sm leading-6 text-white/80">{t.heroBody}</p>
              <div className="mt-5 grid gap-2">
                {t.badges.map((badge) => (
                  <div key={badge} className="flex items-center gap-2 rounded-md bg-white/10 px-3 py-2 text-sm font-semibold">
                    <span className="h-2 w-2 rounded-full bg-mint" />
                    {badge}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </aside>

        <div className="space-y-6">
          <form onSubmit={submit} className="rounded-lg bg-white p-5 shadow-panel md:p-8">
            <div className="mb-6">
              <div className="mb-4 flex justify-end">
                <button
                  type="button"
                  className="rounded-md border border-stone-300 px-3 py-2 text-sm font-semibold text-ink hover:bg-stone-50"
                  onClick={() => setLanguage((current) => (current === "en" ? "es" : "en"))}
                >
                  {t.lang}
                </button>
              </div>
              <div className="mb-3 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-moss">
                    {t.step} {step + 1} {t.of} 4
                  </p>
                  <h2 className="mt-1 text-2xl font-semibold text-ink">{t.headings[step]}</h2>
                </div>
                <span className="text-sm font-semibold text-stone-500">{progress}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-stone-200">
                <div className="h-full bg-clay transition-all duration-300" style={{ width: `${progress}%` }} />
              </div>
            </div>

            <div key={step} className="animate-[fadeIn_220ms_ease-out]">
              {step === 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  <label className="label">
                    {t.firstName}
                    <input className="field mt-2" value={form.firstName} onChange={(e) => update("firstName", e.target.value)} autoComplete="given-name" />
                  </label>
                  <label className="label">
                    {t.lastName}
                    <input className="field mt-2" value={form.lastName} onChange={(e) => update("lastName", e.target.value)} autoComplete="family-name" />
                  </label>
                  <label className="label">
                    {t.phone}
                    <input className="field mt-2" value={form.phone} onChange={(e) => update("phone", formatPhone(e.target.value))} autoComplete="tel" inputMode="tel" placeholder="(555) 555-1212" />
                  </label>
                  <label className="label">
                    {t.email}
                    <input className="field mt-2" value={form.email} onChange={(e) => update("email", e.target.value)} autoComplete="email" inputMode="email" placeholder="name@example.com" />
                  </label>
                </div>
              ) : null}

              {step === 1 ? (
                <div className="grid gap-4 md:grid-cols-3">
                  <label className="label">
                    {t.zipCode}
                    <input className="field mt-2" value={form.zipCode} onChange={(e) => update("zipCode", e.target.value.replace(/\D/g, "").slice(0, 5))} maxLength={5} inputMode="numeric" />
                  </label>
                  <label className="label">
                    {t.state}
                    <select className="field mt-2" value={form.state} onChange={(e) => update("state", e.target.value)}>
                      <option value="">{t.select}</option>
                      {states.map((state) => <option key={state} value={state}>{state}</option>)}
                    </select>
                  </label>
                  <label className="label">
                    {t.age}
                    <input className="field mt-2" value={form.age} onChange={(e) => update("age", e.target.value.replace(/\D/g, "").slice(0, 3))} inputMode="numeric" />
                  </label>
                </div>
              ) : null}

              {step === 2 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  <label className="label">
                    {t.householdSize}
                    <input className="field mt-2" value={form.householdSize} onChange={(e) => update("householdSize", e.target.value.replace(/\D/g, "").slice(0, 2))} inputMode="numeric" />
                  </label>
                  <label className="label">
                    {t.annualIncome}
                    <input className="field mt-2" value={form.annualIncome} onChange={(e) => update("annualIncome", e.target.value.replace(/\D/g, ""))} inputMode="numeric" />
                  </label>
                  <label className="label">
                    {t.employmentStatus}
                    <select className="field mt-2" value={form.employmentStatus} onChange={(e) => update("employmentStatus", e.target.value)}>
                      <option value="">{t.select}</option>
                      {optionCopy.employmentStatus.map((row) => <option key={row[0]} value={row[0]}>{label(row)}</option>)}
                    </select>
                  </label>
                  <label className="label">
                    {t.currentCoverage}
                    <select className="field mt-2" value={form.currentCoverage} onChange={(e) => update("currentCoverage", e.target.value)}>
                      <option value="">{t.select}</option>
                      {optionCopy.currentCoverage.map((row) => <option key={row[0]} value={row[0]}>{label(row)}</option>)}
                    </select>
                  </label>
                  <label className="label md:col-span-2">
                    {t.employerCoverage}
                    <select className="field mt-2" value={form.employerCoverageOffered} onChange={(e) => update("employerCoverageOffered", e.target.value)}>
                      {optionCopy.employerCoverage.map((row) => <option key={row[0]} value={row[0]}>{label(row)}</option>)}
                    </select>
                  </label>
                </div>
              ) : null}

              {step === 3 ? (
                <div className="grid gap-4">
                  <label className="label">
                    {t.preferredDoctors}
                    <textarea className="field mt-2 min-h-24" value={form.preferredDoctors} onChange={(e) => update("preferredDoctors", e.target.value)} />
                  </label>
                  <label className="label">
                    {t.prescriptions}
                    <textarea className="field mt-2 min-h-24" value={form.prescriptions} onChange={(e) => update("prescriptions", e.target.value)} />
                  </label>
                  <label className="label">
                    {t.preferredRoute}
                    <select className="field mt-2" value={form.preferredRoute} onChange={(e) => update("preferredRoute", e.target.value)}>
                      {optionCopy.preferredRoute.map((row) => <option key={row[0]} value={row[0]}>{label(row)}</option>)}
                    </select>
                  </label>
                  <label className="flex gap-3 text-sm font-medium text-ink">
                    <input type="checkbox" className="mt-1 h-4 w-4" checked={form.wantsNationwidePpo} onChange={(e) => update("wantsNationwidePpo", e.target.checked)} />
                    {t.nationwide}
                  </label>
                  <label className="flex gap-3 text-sm font-medium text-ink">
                    <input type="checkbox" className="mt-1 h-4 w-4" checked={form.complexNeeds} onChange={(e) => update("complexNeeds", e.target.checked)} />
                    {t.complexNeeds}
                  </label>
                  <div className="rounded-md border border-stone-300 bg-stone-50 p-4 text-xs leading-5 text-stone-700">
                    <label className="flex gap-3">
                      <input type="checkbox" className="mt-1 h-4 w-4 shrink-0" required checked={form.tcpaConsent} onChange={(e) => update("tcpaConsent", e.target.checked)} />
                      <span>{t.consent}</span>
                    </label>
                    <p className="mt-3 pl-7">
                      {t.consentLinks}{" "}
                      <Link className="font-semibold text-moss hover:underline" href="/privacy">{t.privacy}</Link>
                      {" "}{t.and}{" "}
                      <Link className="font-semibold text-moss hover:underline" href="/terms">{t.terms}</Link>.
                    </p>
                  </div>
                </div>
              ) : null}
            </div>

            {error ? <p className="mt-5 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}

            <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
              <button type="button" className="button-secondary" onClick={() => setStep((current) => Math.max(current - 1, 0))} disabled={step === 0}>
                {t.back}
              </button>
              {step < 3 ? (
                <button type="button" className="button-primary" onClick={next}>{t.continue}</button>
              ) : (
                <div className="text-right">
                  <button type="submit" className="button-primary bg-ink hover:bg-moss" disabled={isSubmitting}>
                    {isSubmitting ? t.submitting : t.submit}
                  </button>
                  <p className="mt-2 text-xs font-medium text-stone-500">{t.trustSubmit}</p>
                </div>
              )}
            </div>
          </form>

          <section className="rounded-lg bg-white p-5 shadow-panel md:p-6">
            <h2 className="text-xl font-semibold text-ink">{t.sections.compareTitle}</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="rounded-md border border-stone-200 p-4">
                <h3 className="font-semibold text-moss">{t.sections.marketplaceTitle}</h3>
                <p className="mt-2 text-sm leading-6 text-stone-600">{t.sections.marketplaceBody}</p>
              </div>
              <div className="rounded-md border border-stone-200 p-4">
                <h3 className="font-semibold text-clay">{t.sections.ppoTitle}</h3>
                <p className="mt-2 text-sm leading-6 text-stone-600">{t.sections.ppoBody}</p>
              </div>
            </div>
          </section>

          <section className="rounded-lg bg-white p-5 shadow-panel md:p-6">
            <h2 className="text-xl font-semibold text-ink">{t.sections.forTitle}</h2>
            <ul className="mt-4 grid gap-3 text-sm leading-6 text-stone-700">
              {t.sections.forItems.map((item) => (
                <li key={item} className="flex gap-3">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-moss" />
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-lg bg-white p-5 shadow-panel md:p-6">
            <h2 className="text-xl font-semibold text-ink">{t.sections.faqTitle}</h2>
            <div className="mt-4 grid gap-4">
              {t.sections.faq.map(([question, answer]) => (
                <div key={question}>
                  <p className="text-sm font-semibold text-ink">{question}</p>
                  <p className="mt-1 text-sm leading-6 text-stone-600">{answer}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}

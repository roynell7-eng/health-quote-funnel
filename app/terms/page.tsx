import Link from "next/link";

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-paper px-5 py-10">
      <article className="mx-auto max-w-3xl rounded-lg bg-white p-6 shadow-panel md:p-10">
        <Link className="text-sm font-semibold text-moss hover:underline" href="/">Back to form</Link>
        <h1 className="mt-6 text-3xl font-semibold text-ink">Terms of Use</h1>
        <div className="mt-6 space-y-5 text-sm leading-6 text-stone-700">
          <p>
            This website provides a request form for a licensed advisor review of health coverage options.
            The information on this website is not legal, tax, medical, or financial advice.
          </p>
          <p>
            By submitting the form, you confirm that the information you provide is accurate to the best
            of your knowledge and that you consent to be contacted about your request. Consent is not a
            condition of purchase.
          </p>
          <p>
            We do not show prices or guarantee savings, eligibility, plan availability, or enrollment.
            Final options depend on carrier rules, Marketplace rules, state availability, underwriting
            where applicable, enrollment periods, and other eligibility factors.
          </p>
          <p>
            This website is not affiliated with Healthcare.gov, the Health Insurance Marketplace, Medicare,
            Medicaid, or any government agency.
          </p>
        </div>
      </article>
    </main>
  );
}

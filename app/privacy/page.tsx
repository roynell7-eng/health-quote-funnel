import Link from "next/link";

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-paper px-5 py-10">
      <article className="mx-auto max-w-3xl rounded-lg bg-white p-6 shadow-panel md:p-10">
        <Link className="text-sm font-semibold text-moss hover:underline" href="/">Back to form</Link>
        <h1 className="mt-6 text-3xl font-semibold text-ink">Privacy Policy</h1>
        <div className="mt-6 space-y-5 text-sm leading-6 text-stone-700">
          <p>
            We collect the information you submit through this website, including contact details,
            household details, coverage preferences, health-plan related notes, and tracking data such as
            UTM parameters.
          </p>
          <p>
            We use this information to review coverage options, contact you about your request, improve
            advertising performance, and maintain business records. We may share your information with
            licensed insurance professionals, service providers, and technology vendors who help process
            and respond to your request.
          </p>
          <p>
            We do not claim to represent Healthcare.gov or any government agency. Submitting this form
            does not guarantee eligibility, pricing, enrollment, subsidy availability, or savings.
          </p>
          <p>
            You may request access, correction, or deletion of your information by contacting the website
            owner. Some records may be retained where required for legal, compliance, fraud prevention, or
            business purposes.
          </p>
        </div>
      </article>
    </main>
  );
}

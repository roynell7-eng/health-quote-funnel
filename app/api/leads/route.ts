import { NextResponse } from "next/server";
import { classifyLead, estimateFplPercent, normalizeLead, validateLead } from "@/lib/lead";

export const runtime = "edge";

type LeadRecord = ReturnType<typeof normalizeLead> & {
  classification: string;
  fplPercent: number;
  createdAt: string;
  isDemo: boolean;
};

type ExistingLead = {
  id: string;
  submission_count: number | null;
};

function toSupabaseRow(record: LeadRecord, count: number, lastSubmittedAt: string) {
  return {
    first_name: record.firstName,
    last_name: record.lastName,
    phone: record.phone,
    email: record.email,
    zip_code: record.zipCode,
    state: record.state,
    age: record.age,
    household_size: record.householdSize,
    annual_income: record.annualIncome,
    employment_status: record.employmentStatus,
    current_coverage: record.currentCoverage,
    employer_coverage_offered: record.employerCoverageOffered,
    preferred_doctors: record.preferredDoctors,
    prescriptions: record.prescriptions,
    preferred_route: record.preferredRoute,
    wants_nationwide_ppo: record.wantsNationwidePpo,
    complex_needs: record.complexNeeds,
    tcpa_consent: record.tcpaConsent,
    classification: record.classification,
    fpl_percent: record.fplPercent,
    utm: record.utm,
    gclid: record.tracking.gclid,
    utm_source: record.tracking.utm_source,
    utm_medium: record.tracking.utm_medium,
    utm_campaign: record.tracking.utm_campaign,
    utm_content: record.tracking.utm_content,
    utm_term: record.tracking.utm_term,
    landing_page_url: record.tracking.landing_page_url,
    referrer: record.tracking.referrer,
    tracking_timestamp: record.tracking.timestamp,
    user_agent: record.tracking.user_agent,
    is_demo: record.isDemo,
    lead_status: record.isDemo ? "demo_test" : "new",
    submission_count: count,
    last_submitted_at: lastSubmittedAt
  };
}

async function findExistingLead(url: string, key: string, table: string, email: string, phone: string) {
  const headers = {
    apikey: key,
    Authorization: `Bearer ${key}`
  };

  const byEmail = await fetch(
    `${url}/rest/v1/${table}?select=id,submission_count&email=eq.${encodeURIComponent(email)}&limit=1`,
    { headers }
  );

  if (!byEmail.ok) {
    throw new Error(`Supabase duplicate email lookup failed: ${await byEmail.text()}`);
  }

  const emailRows = (await byEmail.json()) as ExistingLead[];
  if (emailRows[0]) return emailRows[0];

  const byPhone = await fetch(
    `${url}/rest/v1/${table}?select=id,submission_count&phone=eq.${encodeURIComponent(phone)}&limit=1`,
    { headers }
  );

  if (!byPhone.ok) {
    throw new Error(`Supabase duplicate phone lookup failed: ${await byPhone.text()}`);
  }

  const phoneRows = (await byPhone.json()) as ExistingLead[];
  return phoneRows[0] || null;
}

async function saveToSupabase(record: LeadRecord) {
  if (record.isDemo) {
    console.info("Demo lead accepted without Supabase storage", {
      email: record.email,
      phone: record.phone,
      classification: record.classification,
      lead_status: "demo_test",
      submitted_at: record.createdAt
    });

    return {
      skipped: true,
      demo: true,
      reason: "DEMO_MODE=true uses fake/test storage only."
    };
  }

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const table = process.env.SUPABASE_LEADS_TABLE || "health_insurance_leads";

  if (!url || !key) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Supabase environment variables are not set.");
    }

    return { skipped: true, reason: "Supabase environment variables are not set." };
  }

  const existing = await findExistingLead(url, key, table, record.email, record.phone);
  const count = (existing?.submission_count || 0) + 1;
  const lastSubmittedAt = record.createdAt;
  const endpoint = existing
    ? `${url}/rest/v1/${table}?id=eq.${encodeURIComponent(existing.id)}`
    : `${url}/rest/v1/${table}`;

  const response = await fetch(endpoint, {
    method: existing ? "PATCH" : "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal"
    },
    body: JSON.stringify(
      existing
        ? toSupabaseRow(record, count, lastSubmittedAt)
        : { ...toSupabaseRow(record, count, lastSubmittedAt), created_at: record.createdAt }
    )
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`Supabase save failed: ${message}`);
  }

  return { skipped: false, duplicate: Boolean(existing), submissionCount: count };
}

function formatTracking(record: LeadRecord) {
  const rows = {
    gclid: record.tracking.gclid,
    utm_source: record.tracking.utm_source,
    utm_medium: record.tracking.utm_medium,
    utm_campaign: record.tracking.utm_campaign,
    utm_content: record.tracking.utm_content,
    utm_term: record.tracking.utm_term,
    landing_page_url: record.tracking.landing_page_url,
    referrer: record.tracking.referrer,
    timestamp: record.tracking.timestamp,
    user_agent: record.tracking.user_agent
  };
  const entries = Object.entries(rows).filter(([, value]) => value);
  if (!entries.length) return "None captured";
  return entries.map(([key, value]) => `${key}: ${value}`).join("\n");
}

async function sendNotification(record: LeadRecord) {
  if (record.isDemo) {
    console.info("Demo lead notification skipped", {
      email: record.email,
      lead_status: "demo_test",
      submitted_at: record.createdAt
    });

    return {
      skipped: true,
      demo: true,
      reason: "DEMO_MODE=true skips Resend notifications."
    };
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFICATION_EMAIL;
  const from = process.env.FROM_EMAIL || "Lead Funnel <onboarding@resend.dev>";

  if (!apiKey || !to) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Email environment variables are not set.");
    }

    return { skipped: true, reason: "Email environment variables are not set." };
  }

  const fullName = `${record.firstName} ${record.lastName}`.trim();
  const text = `${record.isDemo ? "[DEMO/TEST] " : ""}New health insurance lead

Lead name: ${fullName}
Phone: ${record.phone}
Email: ${record.email}
ZIP/state: ${record.zipCode}, ${record.state}
Household size: ${record.householdSize}
Income: $${record.annualIncome.toLocaleString("en-US")}
Current coverage: ${record.currentCoverage}
Preferred route: ${record.preferredRoute}
Classification: ${record.classification}
Demo/test lead: ${record.isDemo ? "Yes" : "No"}

UTM tracking data:
${formatTracking(record)}
`;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from,
      to,
      subject: `${record.isDemo ? "[DEMO] " : ""}New health insurance lead: ${fullName || record.email}`,
      text
    })
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`Email notification failed: ${message}`);
  }

  return { skipped: false };
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const lead = normalizeLead(body);
    const errors = validateLead(lead);
    const isDemo = process.env.DEMO_MODE === "true";

    if (errors.length) {
      return NextResponse.json({ errors }, { status: 400 });
    }

    const classification = classifyLead(lead);
    const record: LeadRecord = {
      ...lead,
      classification,
      fplPercent: estimateFplPercent(lead.householdSize, lead.annualIncome),
      createdAt: new Date().toISOString(),
      isDemo
    };

    const storage = await saveToSupabase(record);
    const notification = await sendNotification(record);

    return NextResponse.json({
      ok: true,
      demo: isDemo,
      storage,
      notification,
      classification,
      message:
        "Based on your answers, a licensed advisor will review your options and contact you shortly."
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      {
        error:
          "We could not submit your information right now. Please try again in a few minutes."
      },
      { status: 500 }
    );
  }
}

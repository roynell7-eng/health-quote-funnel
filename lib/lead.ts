export type EmploymentStatus =
  | "employed"
  | "self_employed"
  | "business_owner"
  | "unemployed"
  | "retired"
  | "student"
  | "other";

export type CurrentCoverage =
  | "none"
  | "marketplace"
  | "employer"
  | "medicaid"
  | "medicare"
  | "private"
  | "cobra"
  | "other";

export type PreferredRoute = "marketplace" | "private_ppo" | "unsure";

export type EmployerCoverage = "yes_affordable" | "yes_not_affordable" | "no" | "unsure";

export type Classification =
  | "Marketplace likely"
  | "Private PPO likely"
  | "Needs review"
  | "Not a fit / Medicare-Medicaid route";

export type LeadPayload = {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  zipCode: string;
  state: string;
  age: number;
  householdSize: number;
  annualIncome: number;
  employmentStatus: EmploymentStatus;
  currentCoverage: CurrentCoverage;
  employerCoverageOffered: EmployerCoverage;
  preferredDoctors: string;
  prescriptions: string;
  preferredRoute: PreferredRoute;
  wantsNationwidePpo: boolean;
  complexNeeds: boolean;
  tcpaConsent: boolean;
  utm: Record<string, string>;
  tracking: {
    gclid: string;
    utm_source: string;
    utm_medium: string;
    utm_campaign: string;
    utm_content: string;
    utm_term: string;
    landing_page_url: string;
    referrer: string;
    timestamp: string;
    user_agent: string;
  };
};

const fpl2026: Record<number, number> = {
  1: 15650,
  2: 21150,
  3: 26650,
  4: 32150,
  5: 37650,
  6: 43150,
  7: 48650,
  8: 54150
};

export function estimateFplPercent(householdSize: number, annualIncome: number) {
  const normalizedSize = Math.max(1, Math.floor(householdSize || 1));
  const base =
    normalizedSize <= 8
      ? fpl2026[normalizedSize]
      : fpl2026[8] + (normalizedSize - 8) * 5500;

  if (!annualIncome || annualIncome < 0) {
    return 0;
  }

  return Math.round((annualIncome / base) * 100);
}

export function classifyLead(lead: LeadPayload): Classification {
  const fplPercent = estimateFplPercent(lead.householdSize, lead.annualIncome);
  const hasComplexCoverage =
    lead.currentCoverage === "medicaid" || lead.currentCoverage === "medicare";
  const hasComplexMedicalNeeds =
    lead.complexNeeds ||
    lead.prescriptions.trim().length > 80 ||
    lead.preferredDoctors.trim().length > 120;

  if (lead.age >= 65 || hasComplexCoverage) {
    return "Not a fit / Medicare-Medicaid route";
  }

  if (
    hasComplexMedicalNeeds ||
    lead.employerCoverageOffered === "yes_affordable" ||
    lead.currentCoverage === "cobra"
  ) {
    return "Needs review";
  }

  if (
    lead.preferredRoute === "private_ppo" ||
    lead.wantsNationwidePpo ||
    lead.employmentStatus === "self_employed" ||
    lead.employmentStatus === "business_owner" ||
    fplPercent > 400
  ) {
    return "Private PPO likely";
  }

  if (
    lead.preferredRoute === "marketplace" ||
    lead.employerCoverageOffered === "no" ||
    lead.employerCoverageOffered === "yes_not_affordable" ||
    (fplPercent >= 100 && fplPercent <= 400)
  ) {
    return "Marketplace likely";
  }

  return "Needs review";
}

export function normalizeLead(input: Partial<LeadPayload>): LeadPayload {
  return {
    firstName: String(input.firstName || "").trim(),
    lastName: String(input.lastName || "").trim(),
    phone: String(input.phone || "").trim(),
    email: String(input.email || "").trim().toLowerCase(),
    zipCode: String(input.zipCode || "").trim(),
    state: String(input.state || "").trim().toUpperCase(),
    age: Number(input.age || 0),
    householdSize: Number(input.householdSize || 1),
    annualIncome: Number(input.annualIncome || 0),
    employmentStatus: input.employmentStatus || "other",
    currentCoverage: input.currentCoverage || "none",
    employerCoverageOffered: input.employerCoverageOffered || "unsure",
    preferredDoctors: String(input.preferredDoctors || "").trim(),
    prescriptions: String(input.prescriptions || "").trim(),
    preferredRoute: input.preferredRoute || "unsure",
    wantsNationwidePpo: Boolean(input.wantsNationwidePpo),
    complexNeeds: Boolean(input.complexNeeds),
    tcpaConsent: Boolean(input.tcpaConsent),
    utm: input.utm || {},
    tracking: {
      gclid: String(input.tracking?.gclid || input.utm?.gclid || ""),
      utm_source: String(input.tracking?.utm_source || input.utm?.utm_source || ""),
      utm_medium: String(input.tracking?.utm_medium || input.utm?.utm_medium || ""),
      utm_campaign: String(input.tracking?.utm_campaign || input.utm?.utm_campaign || ""),
      utm_content: String(input.tracking?.utm_content || input.utm?.utm_content || ""),
      utm_term: String(input.tracking?.utm_term || input.utm?.utm_term || ""),
      landing_page_url: String(input.tracking?.landing_page_url || ""),
      referrer: String(input.tracking?.referrer || ""),
      timestamp: String(input.tracking?.timestamp || new Date().toISOString()),
      user_agent: String(input.tracking?.user_agent || "")
    }
  };
}

export function validateLead(lead: LeadPayload) {
  const errors: string[] = [];

  if (!lead.firstName) errors.push("First name is required.");
  if (!lead.lastName) errors.push("Last name is required.");
  if (!/^\+?[0-9 .()-]{10,}$/.test(lead.phone)) errors.push("Valid phone is required.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) errors.push("Valid email is required.");
  if (!/^\d{5}$/.test(lead.zipCode)) errors.push("Valid ZIP code is required.");
  if (!/^[A-Z]{2}$/.test(lead.state)) errors.push("Two-letter state is required.");
  if (lead.age < 18 || lead.age > 120) errors.push("Age must be between 18 and 120.");
  if (lead.householdSize < 1 || lead.householdSize > 20) errors.push("Household size must be between 1 and 20.");
  if (lead.annualIncome < 0) errors.push("Income must be zero or greater.");
  if (!lead.tcpaConsent) errors.push("TCPA consent is required.");

  return errors;
}

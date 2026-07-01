# Health Insurance Lead Funnel

Deploy-ready Next.js funnel for health insurance lead collection, smart qualification, Supabase storage, and instant email notifications.

## Setup

1. Install dependencies:

```bash
pnpm install
```

2. Copy `.env.example` to `.env.local` and fill in:

```bash
NEXT_PUBLIC_GTM_ID=
NEXT_PUBLIC_GOOGLE_ADS_ID=
NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_LABEL=
NEXT_PUBLIC_META_PIXEL_ID=
DEMO_MODE=false
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
SUPABASE_LEADS_TABLE=health_insurance_leads
RESEND_API_KEY=
NOTIFICATION_EMAIL=
FROM_EMAIL=
```

3. Create a Supabase table named `health_insurance_leads`:

```sql
create table health_insurance_leads (
  id uuid primary key default gen_random_uuid(),
  first_name text not null,
  last_name text not null,
  phone text not null,
  email text not null,
  zip_code text not null,
  state text not null,
  age int not null,
  household_size int not null,
  annual_income numeric not null,
  employment_status text not null,
  current_coverage text not null,
  employer_coverage_offered text not null,
  preferred_doctors text,
  prescriptions text,
  preferred_route text not null,
  wants_nationwide_ppo boolean not null default false,
  complex_needs boolean not null default false,
  tcpa_consent boolean not null default false,
  classification text not null,
  fpl_percent int,
  utm jsonb not null default '{}'::jsonb,
  gclid text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  landing_page_url text,
  referrer text,
  tracking_timestamp timestamptz,
  user_agent text,
  is_demo boolean not null default false,
  lead_status text not null default 'new',
  submission_count int not null default 1,
  last_submitted_at timestamptz,
  created_at timestamptz not null default now()
);
```

For an existing table, add the launch fields:

```sql
alter table health_insurance_leads
  add column if not exists gclid text,
  add column if not exists utm_source text,
  add column if not exists utm_medium text,
  add column if not exists utm_campaign text,
  add column if not exists utm_content text,
  add column if not exists utm_term text,
  add column if not exists landing_page_url text,
  add column if not exists referrer text,
  add column if not exists tracking_timestamp timestamptz,
  add column if not exists user_agent text,
  add column if not exists is_demo boolean not null default false,
  add column if not exists lead_status text not null default 'new',
  add column if not exists submission_count int not null default 1,
  add column if not exists last_submitted_at timestamptz;
```

4. Run locally:

```bash
pnpm dev
```

## Notes

- The thank-you page intentionally shows a neutral review message.
- Prices, savings claims, and eligibility guarantees are not shown.
- Google Tag Manager, Google Ads conversion tracking, and Meta Pixel are controlled by environment variables.
- With `DEMO_MODE=false`, the API route saves the lead first and sends a Resend notification with the captured UTM data.
- In production, missing Supabase or email environment variables cause the submission to fail instead of silently losing a lead.
- Duplicate protection checks existing Supabase rows by email first, then phone. Matching rows are updated and `submission_count` plus `last_submitted_at` are refreshed.

## Local Testing

Run the app locally:

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000`.

For colleague testing without live backend services, set:

```bash
DEMO_MODE=true
```

When `DEMO_MODE=true`, submissions succeed without Supabase or Resend. The API uses fake/test handling only, skips external storage and email, returns a demo success response, and the thank-you page shows a demo notice.

Turn demo mode off before launch:

```bash
DEMO_MODE=false
```

## Vercel Deployment

1. Push the project to a Git provider.
2. In Vercel, create a new project from the repository.
3. Deploy. `vercel.json` sets `DEMO_MODE=true` by default so preview submissions work without Supabase or Resend.
4. Use Vercel Preview Deployments for tester feedback before promoting to production.

To share a preview with testers, open the deployment in Vercel, copy the Preview URL, and send that URL. Test leads will not be saved to Supabase or emailed while `DEMO_MODE=true`.

For production launch, add real Supabase and Resend environment variables in Vercel and override:

```bash
DEMO_MODE=false
```

## Supabase Connection

1. Create the `health_insurance_leads` table with the SQL above.
2. Add `SUPABASE_URL` from Project Settings > API.
3. Add `SUPABASE_SERVICE_ROLE_KEY` from Project Settings > API.
4. Keep the service role key only in server-side environment variables. Do not expose it as `NEXT_PUBLIC`.

## Resend Connection

1. Create or verify a sending domain in Resend.
2. Add `RESEND_API_KEY`.
3. Add `NOTIFICATION_EMAIL` for the inbox that should receive lead alerts.
4. Add `FROM_EMAIL`, such as `Leads <leads@yourdomain.com>`.

## Analytics Placeholders

All analytics variables are optional and safe to leave empty:

```bash
NEXT_PUBLIC_GTM_ID=
NEXT_PUBLIC_GOOGLE_ADS_ID=
NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_LABEL=
NEXT_PUBLIC_META_PIXEL_ID=
```

When populated, lead submissions trigger GTM `lead_submit`, Google Ads conversion, and Meta Pixel `Lead` events.

## CSV Export From Supabase

1. Open Supabase and select the project.
2. Go to Table Editor.
3. Open the `health_insurance_leads` table.
4. Use Export or Download CSV from the table toolbar.
5. Choose visible columns or all columns, then download the file.

For SQL exports, open SQL Editor and run:

```sql
select *
from health_insurance_leads
order by last_submitted_at desc nulls last, created_at desc;
```

Then use the results download button to export CSV.

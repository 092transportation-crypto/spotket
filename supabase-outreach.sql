-- Outreach tool (admin only). Run once in the Supabase SQL editor; safe to re-run.
--
-- Deliberately a SEPARATE table from `leads`: `leads` holds inbound inquiries,
-- and the lead-follow-up cron automatically emails every row there that has
-- an email address. Cold prospects must never be emailed without approval,
-- so they live here instead.

create table if not exists outreach_leads (
  id uuid primary key default gen_random_uuid(),
  place_id text unique not null,           -- Google Places id; dedupe key
  name text not null,
  address text,
  phone text,
  website text,
  rating numeric,
  rating_count integer,
  search_query text,

  email text,
  emails_found text[] not null default '{}',
  email_status text not null default 'pending',  -- pending | found | none | error
  site_signals jsonb,                       -- facts observed on the site (used by the writer)

  draft_subject text,
  draft_body text,

  -- new | drafted | approved | sent | replied | not_interested | client | skipped | unsubscribed
  status text not null default 'new',
  approved_at timestamptz,
  sent_at timestamptz,
  resend_id text,
  last_error text,
  notes text,

  unsubscribe_token text unique not null default encode(gen_random_bytes(24), 'hex'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists outreach_leads_status_idx on outreach_leads (status);
create index if not exists outreach_leads_sent_at_idx on outreach_leads (sent_at);
create index if not exists outreach_leads_email_idx on outreach_leads (lower(email));

-- Global do-not-contact list. Checked before drafting and again right before
-- every send, by email address, so an unsubscribed address is never contacted
-- again even if the same business shows up under a new Places search.
create table if not exists outreach_suppressions (
  email text primary key,                   -- always stored lowercase
  reason text not null default 'unsubscribed',
  created_at timestamptz not null default now()
);

-- Service-role access only (the app talks to these tables server-side).
alter table outreach_leads enable row level security;
alter table outreach_suppressions enable row level security;

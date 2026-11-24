# Outreach tool (Admin → Outreach)

Admin-only (behind the existing `/admin` login). Flow:

1. **Leads** — search "dentists Columbia MD" → Google Places → saved to `outreach_leads` (duplicates skipped by Google place id).
2. **Find emails** — visits each lead's homepage + /contact page, stores any public email, or marks "No email". It also records plain facts (booking tool found or not, chat widget found or not, load time, mobile viewport, https).
3. **Write drafts** — Gemini writes a short email (< 90 words) using only those recorded facts.
4. **Review** — edit / approve / skip / rewrite. Nothing is sendable until you click Approve.
5. **Send** — "Start sending" sends approved emails one at a time through Resend, with a random 60–180 s pause, max 25 per day (US Eastern). Keep the tab open while it runs.
6. **Tracking** — status per lead with filters: new / drafted / approved / sent / replied / not interested / client / skipped / unsubscribed. Replied / not interested / client are set by hand (replies arrive in your inbox, not in the app).

Every email automatically ends with your name, "Spotket", your mailing address and a one-click unsubscribe link, plus `List-Unsubscribe` / `List-Unsubscribe-Post` headers (Gmail/Yahoo one-click). Unsubscribing adds the address to `outreach_suppressions`; it is re-checked before drafting, approving and right before every send, so it is never contacted again.

Why a separate table instead of `leads`: the existing lead-follow-up cron automatically emails every row in `leads` that has an email. Cold prospects must not be emailed without approval, so they live in `outreach_leads`.

## One-time setup

1. Supabase → SQL editor → run `supabase-outreach.sql` (safe to re-run).
2. Add the env vars below in Vercel → spotket → Settings → Environment Variables, then redeploy.

## API keys and settings

No keys are in the code. All are read from environment variables.

| Env var | Required for | Where to get it |
|---|---|---|
| `GOOGLE_PLACES_API_KEY` | Lead search | [Google Cloud Console](https://console.cloud.google.com/): create or pick a project, attach a billing account, go to **APIs & Services → Library**, enable **Places API (New)**, then **Credentials → Create credentials → API key**. Under **API restrictions**, limit it to Places API (New). It's called server-side, so there's no website restriction. Requesting phone/website/rating is billed as the Text Search **Enterprise** SKU (one charge per page of up to 20 results; a search uses up to 3 pages). Google gives a monthly free allowance; see https://developers.google.com/maps/billing-and-pricing/pricing. Setting a daily quota cap in the console is a good idea. |
| `GEMINI_API_KEY` | Email writer | [Google AI Studio → API keys](https://aistudio.google.com/apikey) → **Create API key**. Optional: `GEMINI_MODEL` (default `gemini-flash-latest`). |
| `RESEND_API_KEY` | Sending | [resend.com](https://resend.com): **Domains → Add domain** (your `SENDER_DOMAIN`), add the DNS records it shows (SPF + DKIM; also add a DMARC TXT record) at your registrar, and wait for **Verified**. Then go to **API Keys → Create**, choose **Sending access** and restrict it to that domain. |
| `SENDER_DOMAIN` | Sending | A **separate** domain you own just for outreach (e.g. a variation of spotket.com), so cold email can't hurt spotket.com's main inbox reputation. Must be verified in Resend. Warm it up slowly; 25/day is a sensible ceiling. |
| `SENDER_NAME` | Sending | Your name as it should appear in the From line and signature. |
| `MAILING_ADDRESS` | Sending | A physical postal address (a street address, a P.O. box, or a registered private mailbox). This is required by CAN-SPAM. |
| `OUTREACH_UNSUBSCRIBE_BASE_URL` | Sending | Public base URL where this code is deployed, e.g. `https://www.spotket.com`. Use production **after merging**: preview URLs may sit behind Vercel login, so recipients couldn't open the unsubscribe link. |
| `OUTREACH_SENDING_ENABLED` | Sending | Set to `true` to turn sending on. Anything else keeps sending off (kill switch). |
| `OUTREACH_REPLY_TO` | Optional (recommended) | An inbox you actually read. Resend doesn't host inboxes, so without this, replies to the sending domain go nowhere unless you set up mail on it. |
| `SENDER_LOCAL_PART` | Optional | Part before the @ in the From address (default `hello`, so `hello@SENDER_DOMAIN`). |

Already configured for this project (no action needed): `NEXT_PUBLIC_SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_DASHBOARD_PASSWORD`, `SESSION_SECRET`.

## Guarantees enforced on the server

These are enforced in the server code, so the browser can't skip them:

- Only leads with status `approved` (set by you on the Review tab) can be sent.
- A draft can only be approved if it's under 90 words, has no links, has a plain subject, and the address isn't unsubscribed.
- Editing an approved draft sends it back to `drafted` for re-approval.
- 25 per day (America/New_York calendar day), counted from actual send times. A second open tab can't push past the cap.
- At least 45 s between sends, even if the page misbehaves. The page itself waits a random 60–180 s.
- The suppression list is checked right before each send.
- A failed send goes back to `drafted` with the error shown, so it never retries in a loop.

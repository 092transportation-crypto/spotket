/**
 * Gemini cold-email writer. Input is ONLY what we actually observed on the
 * lead's site (see site-scan.ts); the prompt forbids inventing anything else.
 * Output is validated server-side (word limit, no links, no clickbait).
 * The signature, mailing address and unsubscribe link are NOT written by the
 * model — sender.ts appends them to every email at send time.
 */
import { MAX_BODY_WORDS, wordCount } from "./config";
import type { OutreachLead } from "./db";
import type { SiteSignals } from "./site-scan";

const GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const DEFAULT_MODEL = "gemini-flash-latest";

/** Observations the email may mention, each phrased so it can't overclaim. */
export function observations(s: SiteSignals | null): string[] {
  if (!s) return [];
  const out: string[] = [];
  if (!s.bookingTools.length && !s.bookingPhrases.length) {
    out.push("I could not find a way to book or request an appointment online on the homepage or contact page.");
  } else if (!s.bookingTools.length && s.bookingPhrases.length) {
    out.push(`The site mentions "${s.bookingPhrases[0]}" but I did not see a scheduling tool, so it may route to a form or phone call.`);
  } else {
    out.push(`The site already uses ${s.bookingTools.join(", ")} for booking.`);
  }
  if (!s.chatWidgets.length) out.push("I did not see a chat option or chatbot on the pages I checked.");
  else out.push(`The site already has a chat widget (${s.chatWidgets.join(", ")}).`);
  if (s.loadMs != null && s.loadMs >= 4000) {
    out.push(`The homepage took about ${Math.round(s.loadMs / 1000)} seconds to load when I checked.`);
  }
  if (!s.hasViewportMeta) out.push("The homepage does not appear to be set up for mobile screens (no viewport tag).");
  if (!s.https) out.push("The site loads over http rather than https.");
  return out;
}

const SYSTEM = `You write short, honest cold emails for Spotket, a small agency that sets up AI chatbots and simple automations (answering common questions, capturing leads, booking requests, after-hours replies) for local businesses.

Hard rules — breaking any of them makes the email unusable:
- Body under ${MAX_BODY_WORDS} words. Plain text. No links, no emojis, no bullet points.
- Only mention facts given in OBSERVATIONS or BUSINESS. Never invent numbers, results, statistics, clients, reviews, prior contact, or familiarity ("loved your post", "as we discussed").
- Phrase observations as what you noticed, softly ("I couldn't find…", "I didn't see…"), never as a certainty about their business.
- If OBSERVATIONS say they already have a chat widget or booking tool, do not pretend they lack it; pick a different angle or keep the offer general.
- No pressure or fake urgency, no guarantees, no flattery beyond one plain sentence.
- Subject line: plain and descriptive, 3–8 words, no "Re:", "Fwd:", questions designed to trick, ALL CAPS, or emojis.
- Greet with "Hi" plus the business name (or "Hi there" if the name is awkward). Do not sign off or add a signature — that is added later.
- End with one low-pressure question asking if they'd like to hear more.

Return JSON only: {"subject": string, "body": string}`;

function buildPrompt(lead: OutreachLead): string {
  const s = lead.site_signals;
  const obs = observations(s);
  return [
    "BUSINESS:",
    `- Name: ${lead.name}`,
    lead.search_query ? `- Found via search: ${lead.search_query}` : "",
    lead.address ? `- Address: ${lead.address}` : "",
    lead.rating != null ? `- Google rating: ${lead.rating}${lead.rating_count ? ` (${lead.rating_count} reviews)` : ""}` : "",
    s?.title ? `- Website title: ${s.title}` : "",
    s?.metaDescription ? `- Website description: ${s.metaDescription}` : "",
    s?.textSample ? `- Homepage text excerpt: ${s.textSample.slice(0, 900)}` : "",
    "",
    "OBSERVATIONS (the only site facts you may mention):",
    ...(obs.length ? obs.map((o) => `- ${o}`) : ["- none"]),
  ]
    .filter((l) => l !== "")
    .join("\n");
}

const CLICKBAIT = /^(re|fwd?)\s*:|!{2,}|\b(urgent|act now|limited time|free money|guarantee[d]?|last chance)\b/i;

export function validateDraft(subject: string, body: string): string | null {
  if (!subject.trim() || !body.trim()) return "Subject and body are required.";
  const words = wordCount(body);
  if (words >= MAX_BODY_WORDS) return `Body is ${words} words; it must be under ${MAX_BODY_WORDS}.`;
  if (/https?:\/\/|www\./i.test(body)) return "Body must not contain links (the unsubscribe link is added automatically).";
  if (CLICKBAIT.test(subject) || subject === subject.toUpperCase()) return "Subject looks like clickbait — keep it plain.";
  if (wordCount(subject) > 10) return "Subject is too long (max 10 words).";
  return null;
}

async function callGemini(prompt: string, extra?: string): Promise<{ subject: string; body: string }> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not set.");
  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const res = await fetch(`${GEMINI_API_BASE}/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM }] },
      contents: [{ role: "user", parts: [{ text: extra ? `${prompt}\n\n${extra}` : prompt }] }],
      generationConfig: {
        temperature: 0.6,
        maxOutputTokens: 2048,
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: { subject: { type: "STRING" }, body: { type: "STRING" } },
          required: ["subject", "body"],
        },
      },
    }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`Gemini responded ${res.status}: ${(await res.text().catch(() => "")).slice(0, 300)}`);
  const data = (await res.json()) as { candidates?: Array<{ content?: { parts?: Array<{ text?: string; thought?: boolean }> } }> };
  const text = (data.candidates?.[0]?.content?.parts ?? [])
    .filter((p) => typeof p.text === "string" && !p.thought)
    .map((p) => p.text)
    .join("")
    .trim();
  let parsed: { subject?: unknown; body?: unknown };
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("Gemini returned something that wasn't JSON.");
  }
  return { subject: String(parsed.subject ?? "").trim(), body: String(parsed.body ?? "").trim() };
}

/** Writes a draft; retries once with the validation problem as feedback. */
export async function writeDraft(lead: OutreachLead): Promise<{ subject: string; body: string }> {
  const prompt = buildPrompt(lead);
  let draft = await callGemini(prompt);
  let problem = validateDraft(draft.subject, draft.body);
  if (problem) {
    draft = await callGemini(prompt, `Your previous attempt was rejected: ${problem} Rewrite it following every rule.`);
    problem = validateDraft(draft.subject, draft.body);
    if (problem) throw new Error(`Draft failed checks twice: ${problem}`);
  }
  return draft;
}

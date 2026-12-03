import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "/terms",
  "Terms of Service",
  "Spotket Terms of Service for the Growth Package and Pro: services, fees, term and cancellation, ownership, and liability.",
);

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-lg font-semibold text-white">{title}</h2>
      <div className="mt-3 space-y-3">{children}</div>
    </section>
  );
}

function Bullets({ children }: { children: ReactNode }) {
  return <ul className="list-disc space-y-2 pl-5">{children}</ul>;
}

function B({ children }: { children: ReactNode }) {
  return <strong className="font-semibold text-white">{children}</strong>;
}

export default function TermsPage() {
  return (
    <div className="px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-light">
          Legal
        </p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Spotket Terms of Service
        </h1>

        <div className="mt-10 space-y-8 text-sm leading-relaxed text-neutral-400">
          <div className="space-y-3">
            <p>
              These terms are between{" "}
              <B>Spotket LLC, a Maryland limited liability company</B>{" "}
              (&quot;Spotket&quot;), and any business that buys or uses Spotket&apos;s services
              (&quot;Client&quot;). The &quot;Start Date&quot; is the date of
              Client&apos;s first payment.
            </p>
            <p>
              <B>
                By paying for or using Spotket&apos;s services, Client agrees to
                these terms.
              </B>
            </p>
            <p className="text-neutral-500">Last updated: December 3, 2026</p>
          </div>

          <Section title="1. Services">
            <p>Spotket offers two packages. Client receives the package it signs up for.</p>
            <p><B>Growth Package.</B> Spotket will provide:</p>
            <ol className="list-decimal space-y-2 pl-5">
              <li>
                A new website for Client&apos;s business, designed for desktop
                and mobile.
              </li>
              <li>
                A 24/7 AI chat assistant on the website that answers customer
                questions and collects contact details.
              </li>
              <li>
                Text alerts to Client&apos;s phone number when the assistant
                captures a new lead.
              </li>
              <li>
                3&ndash;4 SEO blog posts per week about Client&apos;s business
                and service area.
              </li>
              <li>
                A monthly report of leads, website visitors and search
                performance.
              </li>
            </ol>
            <p>
              <B>Pro.</B> Everything in the Growth Package, plus an AI
              receptionist on Client&apos;s business phone line that:
            </p>
            <ol className="list-decimal space-y-2 pl-5">
              <li>Answers Client&apos;s calls 24/7.</li>
              <li>Books appointments and takes messages.</li>
              <li>Sends a text back to callers whose calls are missed.</li>
              <li>Texts Client a summary of each call.</li>
            </ol>
            <p>
              Pro includes up to 1,000 call minutes per month. Client signs up
              for Pro by booking a call with Spotket; the receptionist goes live
              after Client has tested and approved it.
            </p>
            <p>
              Work not listed above (for example ads, logos, photography or
              extra pages) is quoted separately.
            </p>
          </Section>

          <Section title="2. Fees and payment">
            <Bullets>
              <li>
                <B>Growth Package: $500 per month.</B> <B>Pro: $1,000 per
                month.</B> Billed automatically by card or bank through Stripe
                on the Start Date and the same day each month.
              </li>
              <li>No setup fee on either package.</li>
              <li>
                If a payment fails and is not fixed within 7 days, Spotket may
                pause the services until it is paid.
              </li>
            </Bullets>
          </Section>

          <Section title="3. Term and cancellation">
            <Bullets>
              <li>
                <B>3-month minimum</B> for both packages. The first 3 months from the Start Date
                are the minimum term. After that, the agreement continues month
                to month.
              </li>
              <li>
                Either party can cancel with{" "}
                <B>30 days&apos; written notice</B> (email is fine). Notice
                given during the minimum term takes effect at the end of the
                3 months or 30 days after the notice, whichever is later.
              </li>
              <li>Months already paid are not refunded.</li>
              <li>
                Either party can end the agreement right away if the other
                seriously breaks it and does not fix it within 10 days of
                written notice.
              </li>
            </Bullets>
          </Section>

          <Section title="4. Client responsibilities">
            <Bullets>
              <li>
                Provide accurate business information: services, prices,
                hours, photos and FAQs.
              </li>
              <li>
                Give Spotket the access it needs, such as domain or DNS
                settings.
              </li>
              <li>
                Review blog topics and chat assistant answers, and tell Spotket
                about anything wrong within 5 business days.
              </li>
              <li>
                Make sure anything Client provides (photos, logos, text) is
                Client&apos;s to use.
              </li>
            </Bullets>
          </Section>

          <Section title="5. AI chat assistant and AI receptionist">
            <p>
              The assistant answers from the information Client provides and
              can make mistakes. It is not a substitute for Client&apos;s own
              judgment, and it will not give medical, legal or financial
              advice. Client is responsible for the final information shown to
              customers.
            </p>
            <p>
              The same applies to the Pro AI receptionist: it answers calls from
              the information Client provides and approves, can make mistakes,
              and Client is responsible for the information it gives callers.
            </p>
          </Section>

          <Section title="6. Ownership">
            <Bullets>
              <li>
                Client owns its business name, logo, domain, its content and
                every lead collected.
              </li>
              <li>
                Blog posts become Client&apos;s once the month they were written
                for is paid.
              </li>
              <li>
                Spotket keeps ownership of its software, chat system, templates
                and tools. If the agreement ends with all fees paid, Spotket
                will give Client an export of its website content and blog
                posts within 14 days.
              </li>
            </Bullets>
          </Section>

          <Section title="7. No guarantees">
            <p>
              Spotket will do the work carefully and professionally. It does
              not guarantee any specific number of leads, sales or search
              rankings, because those depend on factors outside its control.
            </p>
          </Section>

          <Section title="8. Limit of liability">
            <p>
              Spotket&apos;s total liability under these terms is limited to the
              fees Client paid in the 3 months before the claim. Neither party
              is liable for indirect losses such as lost profits.
            </p>
          </Section>

          <Section title="9. Confidentiality">
            <p>
              Each party keeps the other&apos;s private business information
              confidential and uses it only for this agreement.
            </p>
          </Section>

          <Section title="10. General">
            <Bullets>
              <li>Maryland law governs these terms.</li>
              <li>
                These terms are the whole agreement. Changes must be in writing
                and agreed by both parties.
              </li>
            </Bullets>
          </Section>

          <Section title="11. Acceptance">
            <p>
              By paying for or using Spotket&apos;s services, Client confirms
              that the person accepting is <B>18 or older</B> and authorized to
              act for the business, and agrees to these terms. No signature is
              needed.
            </p>
            <p>
              Questions about these terms: contact Spotket through spotket.com.
            </p>
          </Section>
        </div>
      </div>
    </div>
  );
}

import Link from "next/link";
import { PlanCards } from "@/components/plan-cards";
import { FaqSection } from "@/components/faq-section";
import {
  PRICING_FAQ,
} from "@/lib/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "/pricing",
  "Pricing",
  "Growth $500/mo: website, 24/7 AI chat, lead texts, 3–4 SEO posts a week. Pro $1,000/mo adds a 24/7 AI receptionist. 3-month minimum, then month to month.",
);

export default function PricingPage() {
  return (
    <div className="px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-light">
          Pricing
        </p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Simple monthly pricing
        </h1>
        <p className="mt-4 text-base leading-relaxed text-neutral-400">
          3-month minimum, then month to month. No setup fee. Cancel with 30 days&apos; notice.
        </p>
      </div>

      <PlanCards heading="h2" className="mt-16" />


      <div className="mx-auto mt-16 max-w-xl text-center">
        <p className="text-sm text-neutral-400">
          Not sure if this is right for your business?
        </p>
        <div className="mt-6">
          <Link
            href="/contact"
            className="text-sm font-semibold text-brand-light transition-colors hover:text-white"
          >
            Book a free 10 minute call &rarr;
          </Link>
        </div>
      </div>

      <FaqSection eyebrow="Pricing FAQ" heading="Billing questions" items={PRICING_FAQ} />
    </div>
  );
}

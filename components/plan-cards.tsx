import Link from "next/link";
import { TermsNote } from "@/components/terms-note";
import { TierIcon, type TierIconName } from "@/components/icons";
import { Reveal } from "@/components/reveal";
import { PRICING_TIERS, PRO_TIER } from "@/lib/site";

/**
 * Growth + Pro plan cards. The single source for /pricing, the homepage and /services,
 * so the plans can never drift between pages. Plan data lives in lib/site.ts.
 */
export function PlanCards({
  heading = "h3",
  reveal = false,
  className = "",
}: {
  heading?: "h2" | "h3";
  reveal?: boolean;
  className?: string;
}) {
  const H = heading;
  const plans = [
    ...PRICING_TIERS.map((t) => ({
      name: t.name,
      price: t.price,
      description: t.description,
      features: t.features as readonly string[],
      featured: t.featured as boolean,
      icon: t.icon as TierIconName,
      cta: { label: "Get Started", href: "/contact" },
    })),
    {
      name: PRO_TIER.name,
      price: PRO_TIER.price,
      description: PRO_TIER.description,
      features: PRO_TIER.features as readonly string[],
      featured: false,
      icon: PRO_TIER.icon as TierIconName,
      cta: PRO_TIER.cta,
    },
  ];

  return (
    <div
      className={`mx-auto grid max-w-md grid-cols-1 gap-6 md:max-w-4xl md:grid-cols-2 ${className}`}
    >
      {plans.map((plan, i) => {
        const card = (
          <div
            className={`flex h-full flex-col rounded-2xl border p-7 ${
              plan.featured
                ? "border-brand/50 bg-gradient-to-b from-brand/15 via-navy-900 to-navy-900"
                : "border-white/10 bg-navy-900/60"
            }`}
          >
            <TierIcon icon={plan.icon} featured={plan.featured} />
            {plan.featured && (
              <span className="mt-4 mb-4 inline-flex w-fit items-center rounded-full bg-brand/20 px-3 py-1 text-xs font-semibold text-brand-light">
                Most Popular
              </span>
            )}
            <H className="mt-4 text-lg font-semibold text-white">{plan.name}</H>
            <p className="mt-3 flex items-baseline gap-1">
              <span className="text-4xl font-bold text-white">
                ${plan.price.toLocaleString("en-US")}
              </span>
              <span className="text-sm text-neutral-400">/month</span>
            </p>
            <p className="mt-3 text-sm leading-relaxed text-neutral-400">
              {plan.description}
            </p>
            <ul className="mt-6 flex-1 space-y-3">
              {plan.features.map((feature) => (
                <li
                  key={feature}
                  className="flex gap-3 text-sm leading-relaxed text-neutral-300"
                >
                  <span className="mt-0.5 text-brand-light">✓</span>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            <Link
              href={plan.cta.href}
              className={`mt-8 inline-flex items-center justify-center rounded-xl px-6 py-3 text-sm font-semibold transition-transform hover:scale-[1.02] active:scale-95 ${
                plan.featured
                  ? "btn-shimmer text-white"
                  : "border border-white/15 text-white hover:bg-white/5"
              }`}
            >
              {plan.cta.label}
            </Link>
            <TermsNote />
          </div>
        );
        return reveal ? (
          <Reveal key={plan.name} delay={i * 80}>
            {card}
          </Reveal>
        ) : (
          <div key={plan.name}>{card}</div>
        );
      })}
    </div>
  );
}

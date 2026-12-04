import Image from "next/image";
import { Reveal } from "@/components/reveal";
import { SAMPLE_SITES } from "@/lib/site";

/** "Our work" gallery of sample sites for fictional demo businesses. Every card says it's a sample. */
export function SampleSites({ heading = "h2" }: { heading?: "h1" | "h2" }) {
  const H = heading;
  return (
    <div className="mx-auto max-w-6xl">
      <Reveal className="text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-light">Our work</p>
        <H className="mt-3 text-3xl font-bold text-white sm:text-4xl">Sample sites, live to click through</H>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-neutral-400 sm:text-base">
          Six sample websites we built for fictional Maryland businesses, so you can see the design and how
          they work on your phone. The businesses, phone numbers and details are made up; your site is built
          around your real business.
        </p>
      </Reveal>

      <ul className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {SAMPLE_SITES.map((site, i) => (
          <li key={site.niche}>
            <Reveal delay={(i % 3) * 80} className="h-full">
              <a
                href={`/samples/${site.niche}`}
                target="_blank"
                rel="noopener"
                className="card-glow group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-navy-900/60 transition-shadow"
              >
                <div className="relative aspect-[8/5] overflow-hidden border-b border-white/10 bg-navy-950">
                  <Image
                    src={`/samples/_thumbs/${site.niche}.jpg`}
                    alt={`Homepage of a sample website for ${site.business}, a fictional ${site.category.toLowerCase()} in ${site.city}`}
                    fill
                    loading="lazy"
                    sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 370px"
                    className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <span className="absolute bottom-3 left-3 rounded-full bg-navy-950/85 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-200">
                    Sample · fictional business
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-xs font-semibold uppercase tracking-widest text-brand-light">{site.category}</p>
                  <p className="mt-1 text-base font-semibold text-white">{site.business}</p>
                  <p className="mt-1 text-sm text-neutral-400">{site.city}</p>
                  <span className="mt-4 text-sm font-semibold text-brand-light group-hover:text-white">
                    View the live sample &rarr;
                  </span>
                </div>
              </a>
            </Reveal>
          </li>
        ))}
      </ul>
    </div>
  );
}

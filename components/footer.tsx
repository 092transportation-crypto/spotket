import Image from "next/image";
import Link from "next/link";
import {
  CONTACT_EMAIL,
  CONTACT_PHONE,
  CONTACT_PHONE_TEL,
  FOOTER_GUIDE_LINKS,
  GOOGLE_REVIEW_URL,
  LANDING_PAGES,
  LEGAL_LINKS,
  NAV_LINKS,
  SITE_NAME,
} from "@/lib/site";

const guideLinks = LANDING_PAGES.filter((page) =>
  (FOOTER_GUIDE_LINKS as readonly string[]).includes(page.slug),
);

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-navy-950">
      <div className="mx-auto max-w-6xl px-4 pb-28 pt-12 sm:px-6 sm:pb-12">
        <div className="flex flex-col gap-10 sm:flex-row sm:justify-between">
          <div className="max-w-sm">
            <Image
              src="/spotket-logo.png"
              alt="Spotket Digital"
              width={1057}
              height={790}
            sizes="96px"
              loading="lazy"
              className="h-16 w-auto"
            />
            <p className="mt-3 text-sm leading-relaxed text-neutral-400">
              AI automation for inboxes, meetings, invoicing, content, and
              leads — plus custom websites that help small businesses grow.
            </p>
          </div>

          <div className="flex gap-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
                Menu
              </p>
              <ul className="mt-3 space-y-2">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-neutral-400 transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
                Contact
              </p>
              <ul className="mt-3 space-y-2">
                <li>
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="text-sm text-neutral-400 transition-colors hover:text-white"
                  >
                    {CONTACT_EMAIL}
                  </a>
                </li>
                {CONTACT_PHONE && (
                  <li>
                    <a href={`tel:${CONTACT_PHONE_TEL}`} className="text-sm text-neutral-400 transition-colors hover:text-white">
                      {CONTACT_PHONE}
                    </a>
                  </li>
                )}
                {GOOGLE_REVIEW_URL && (
                  <li>
                    <a href={GOOGLE_REVIEW_URL} target="_blank" rel="noopener" className="text-sm text-neutral-400 transition-colors hover:text-white">
                      Review us on Google
                    </a>
                  </li>
                )}
              </ul>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
                Guides
              </p>
              <ul className="mt-3 space-y-2">
                {guideLinks.map((page) => (
                  <li key={page.slug}>
                    <Link
                      href={`/lp/${page.slug}`}
                      className="text-sm text-neutral-400 transition-colors hover:text-white"
                    >
                      {page.keyword}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href="/blog"
                    className="text-sm text-neutral-400 transition-colors hover:text-white"
                  >
                    Blog
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-neutral-500">
            &copy; {new Date().getFullYear()} {SITE_NAME}. All rights
            reserved.
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {LEGAL_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-xs text-neutral-500 transition-colors hover:text-white"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}

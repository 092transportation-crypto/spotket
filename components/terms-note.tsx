import Link from "next/link";

export function TermsNote() {
  return (
    <p className="mt-3 text-center text-xs text-neutral-500">
      By subscribing you agree to our{" "}
      <Link
        href="/terms"
        className="text-brand-light underline-offset-2 transition-colors hover:text-white hover:underline"
      >
        Terms of Service
      </Link>
    </p>
  );
}

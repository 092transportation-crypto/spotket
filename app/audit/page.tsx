import { AuditTool } from "@/components/audit-tool";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "/audit",
  "Free Website Audit",
  "Free live website audit for local businesses: speed, mobile, Google SEO, reviews, and chat & booking scored in about 20 seconds, compared with competitors near you, with the top fixes.",
);

export default function AuditPage() {
  return (
    <div className="relative isolate">
      <AuditTool />
    </div>
  );
}

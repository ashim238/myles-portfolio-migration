import { createHash } from "node:crypto";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import JuliusWebsitePage from "@/app/work/_website-redesign/study-page";
import "@/app/styles/portfolio-surfaces.css";
import "@/app/styles/case-study-exhibits.css";

export const metadata: Metadata = {
  title: "Julius Website",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function WebsiteReview({ params }: { params: Promise<{ reviewKey: string }> }) {
  const { reviewKey } = await params;
  const digest = createHash("sha256").update(reviewKey).digest("hex");
  if (digest !== "335f14952ea660f3cd0d4d7138e3c015f1b601e4b375e75920e32ac49255a4a1") notFound();
  return <JuliusWebsitePage />;
}

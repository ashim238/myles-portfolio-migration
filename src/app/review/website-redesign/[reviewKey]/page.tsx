import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isWebsiteReviewKey } from "@/lib/website-review-key";
import JuliusWebsitePage from "@/app/work/_website-redesign/study-page";
import "@/app/styles/portfolio-surfaces.css";
import "@/app/styles/case-study-exhibits.css";

export const metadata: Metadata = {
  title: "Julius Website",
  alternates: { canonical: "/work/julius-website" },
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function WebsiteReview({ params }: { params: Promise<{ reviewKey: string }> }) {
  const { reviewKey } = await params;
  if (!isWebsiteReviewKey(reviewKey)) notFound();
  return <JuliusWebsitePage />;
}

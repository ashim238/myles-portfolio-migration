import { notFound } from "next/navigation";
import { getProjectBySlug } from "@/lib/content";
import { createRouteMetadata } from "@/lib/site-config";
import JuliusWebsitePage from "../_website-redesign/study-page";
import { websiteMeta } from "../_website-redesign/study";

export const metadata = createRouteMetadata({
  title: websiteMeta.title,
  description: websiteMeta.summary,
  path: "/work/julius-website",
  image: "/projects/preview-art/julius/website-cover.webp",
  type: "article",
});

export default async function JuliusWebsite() {
  const project = await getProjectBySlug(websiteMeta.slug);
  if (project?.status !== "published") notFound();
  return <JuliusWebsitePage />;
}

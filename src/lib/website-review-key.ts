import { createHash } from "node:crypto";

const websiteReviewDigest = "335f14952ea660f3cd0d4d7138e3c015f1b601e4b375e75920e32ac49255a4a1";

export function isWebsiteReviewKey(key: string): boolean {
  return createHash("sha256").update(key).digest("hex") === websiteReviewDigest;
}

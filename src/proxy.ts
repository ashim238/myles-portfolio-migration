import { type NextRequest, NextResponse } from "next/server";
import { isWebsiteReviewKey } from "@/lib/website-review-key";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname.startsWith("/review/website-redesign/")) {
    return NextResponse.rewrite(new URL("/404", request.url), { status: 404 });
  }

  // The fallback rewrite runs after ordinary project and image routes. Set
  // its marker from the URL on each request, including requests with headers
  // supplied by a client.
  const headers = new Headers(request.headers);
  headers.delete("x-myles-website-review");
  try {
    if (isWebsiteReviewKey(decodeURIComponent(pathname.split("/")[1]))) {
      headers.set("x-myles-website-review", "1");
    }
  } catch {
    // A malformed percent escape cannot identify the shared review.
  }

  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/:reviewKey/website-redesign", "/review/website-redesign/:reviewKey"],
};

import { NextResponse } from "next/server";
import { isBlockedAiCrawler } from "./app/indexing.mjs";

/*
 * Refuses known AI crawlers (see AI_CRAWLERS in app/indexing.mjs) with a 403,
 * as robots.txt is only a request. robots.txt itself stays readable.
 */
export function proxy(request) {
  if (isBlockedAiCrawler(request.headers.get("user-agent") ?? "")) {
    return new NextResponse("Forbidden", { status: 403, headers: { "X-Robots-Tag": "noindex, nofollow" } });
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!robots\\.txt|_next/static|_next/image|favicon\\.ico).*)"],
};

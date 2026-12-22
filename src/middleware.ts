import { NextResponse, type NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const rawHost =
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    request.nextUrl.host;
  const hostWithoutPort = rawHost.split(",")[0].trim().toLowerCase().replace(/:\d+$/, "");
  const isLocal =
    hostWithoutPort === "localhost" ||
    hostWithoutPort === "127.0.0.1" ||
    hostWithoutPort === "0.0.0.0";

  const forwardedProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    .trim()
    .toLowerCase();

  if (!isLocal && (forwardedProto === "http" || hostWithoutPort.startsWith("www."))) {
    const canonicalHost = hostWithoutPort.replace(/^www\./i, "");
    const destination = `https://${canonicalHost}${request.nextUrl.pathname}${request.nextUrl.search}`;
    return NextResponse.redirect(destination, 301);
  }

  const accept = request.headers.get("accept") || "";
  const { pathname } = request.nextUrl;

  if (pathname === "/.well-known/mcp/server-card.json") {
    const url = request.nextUrl.clone();
    url.pathname = "/api/mcp-server-card";
    return NextResponse.rewrite(url);
  }

  if (
    accept.includes("text/markdown") &&
    !pathname.startsWith("/api") &&
    !pathname.startsWith("/_next") &&
    !pathname.startsWith("/.well-known") &&
    !pathname.includes(".")
  ) {
    const url = request.nextUrl.clone();
    url.pathname = "/api/markdown";
    url.searchParams.set("path", pathname);
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.png|images/).*)"],
};

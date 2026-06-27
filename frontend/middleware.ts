import { updateSession } from "@/lib/supabase/proxy";
import { NextResponse, type NextRequest } from "next/server";

const DEFAULT_SITE_URL = "https://www.girlsgirlhq.com";

function canonicalApexHost(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim() || DEFAULT_SITE_URL;
  try {
    const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    const host = new URL(withProtocol).hostname.toLowerCase();
    return host.startsWith("www.") ? host.slice(4) : host;
  } catch {
    return "girlsgirlhq.com";
  }
}

export async function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();

  const forwardedProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim();
  const isHttp = forwardedProto === "http" || url.protocol === "http:";

  const hostHeader =
    request.headers
      .get("x-forwarded-host")
      ?.split(",")[0]
      ?.trim()
      .toLowerCase() ||
    request.headers.get("host")?.toLowerCase() ||
    url.hostname.toLowerCase();

  const apexHost = canonicalApexHost();
  const shouldRedirectToWww = hostHeader === apexHost;

  if (isHttp || shouldRedirectToWww) {
    if (isHttp) url.protocol = "https:";
    if (shouldRedirectToWww) url.hostname = `www.${apexHost}`;
    return NextResponse.redirect(url, 301);
  }

  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - images - .svg, .png, .jpg, .jpeg, .gif, .webp
     * Feel free to modify this pattern to include more paths.
     */
    "/((?!_next/static|_next/image|favicon.ico|cms(?:/|$)|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

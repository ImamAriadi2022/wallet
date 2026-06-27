import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { logger } from '@/server/shared/logger/Logger';

const CSP_HEADER = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self' https: ws: wss:",
  "frame-ancestors 'none'",
].join('; ');

const SECURITY_HEADERS: Record<string, string> = {
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy': CSP_HEADER,
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'X-XSS-Protection': '0',
};

export function middleware(request: NextRequest) {
  const requestId = globalThis.crypto.randomUUID();
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-request-id', requestId);

  const { pathname, search } = new URL(request.url);
  const method = request.method;
  const ua = request.headers.get('user-agent') || '';
  const referer = request.headers.get('referer') || '';

  logger.info('HTTP', `${method} ${pathname}${search}`, {
    requestId,
    userAgent: ua.substring(0, 80),
    referer: referer.substring(0, 120),
  });

  // Root path redirect: subdomain-based routing
  if (pathname === "/") {
    const host = request.headers.get("host") || "";
    if (host.startsWith("admin.")) {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    if (host.startsWith("app.")) {
      return NextResponse.redirect(new URL("/workspace", request.url));
    }
    return NextResponse.redirect(new URL("/landing", request.url));
  }

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });

  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    response.headers.set(key, value);
  }

  response.headers.set('x-request-id', requestId);
  response.headers.set('x-powered-by', 'NEXAI OS');

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|manifest.json|sw.js|workbox-|icon-|apple-icon|screenshot).*)',
  ],
};

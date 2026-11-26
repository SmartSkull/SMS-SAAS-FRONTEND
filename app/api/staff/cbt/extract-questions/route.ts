import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * Pipes a multipart/form-data file upload directly to the NestJS backend.
 *
 * Next.js rewrites buffer and re-emit the request body, which corrupts the
 * multipart boundary and causes NestJS's FileInterceptor to see an empty
 * upload ("No file uploaded"). A dedicated route handler avoids that by
 * forwarding the raw body stream and all relevant headers untouched.
 *
 * Priority for the backend URL (server-side, so NEXT_PUBLIC_ vars are fine):
 *   1. BACKEND_URL          — explicit server-only Railway URL (best practice)
 *   2. NEXT_PUBLIC_API_BASE_URL — the Railway URL set in Vercel env vars
 *
 * Never falls back to a relative URL or the Vercel domain — that would loop.
 */
export async function POST(req: NextRequest) {
  const backendRoot =
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    '';

  if (!backendRoot || backendRoot.includes('vercel.app') || backendRoot.includes('localhost:3000')) {
    return NextResponse.json(
      {
        message:
          'BACKEND_URL is not configured. Set it in Vercel environment variables to point at your Railway backend (e.g. https://your-app.railway.app).',
        error: 'Service Unavailable',
        statusCode: 503,
      },
      { status: 503 },
    );
  }

  const backendUrl = `${backendRoot.replace(/\/+$/, '')}/staff/cbt/extract-questions`;

  // Forward the content-type header — it carries the multipart boundary that
  // NestJS needs to parse the file. Drop any host/origin headers so the backend
  // doesn't reject the request as cross-origin.
  const forwardHeaders = new Headers();

  const contentType = req.headers.get('content-type');
  if (contentType) forwardHeaders.set('content-type', contentType);

  const authorization = req.headers.get('authorization');
  if (authorization) forwardHeaders.set('authorization', authorization);

  // Forward cookies so the backend's JWT guard passes
  const cookie = req.headers.get('cookie');
  if (cookie) forwardHeaders.set('cookie', cookie);

  try {
    const upstream = await fetch(backendUrl, {
      method: 'POST',
      headers: forwardHeaders,
      body: req.body,
      // @ts-expect-error — duplex is required when streaming a request body in Node 18+
      duplex: 'half',
    });

    const data = await upstream.json().catch(() => null);

    return NextResponse.json(
      data ?? { message: 'Backend returned no JSON', error: 'Bad Gateway', statusCode: 502 },
      { status: upstream.status },
    );
  } catch (err: any) {
    return NextResponse.json(
      { message: `Failed to reach backend at ${backendUrl}: ${err?.message ?? err}`, error: 'Bad Gateway', statusCode: 502 },
      { status: 502 },
    );
  }
}

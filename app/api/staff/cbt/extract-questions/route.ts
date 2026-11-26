import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// Vercel's default body size limit is 4.5 MB. Exam papers can be larger,
// so we disable the built-in body parser and stream the multipart body
// straight through to the backend unchanged.
export const config = { api: { bodyParser: false } };

/**
 * Pipes a multipart/form-data file upload directly to the NestJS backend.
 *
 * Next.js rewrites buffer and re-emit the request body, which corrupts the
 * multipart boundary and causes NestJS's FileInterceptor to see an empty
 * upload ("No file uploaded"). A dedicated route handler avoids that by
 * forwarding the raw body stream and all relevant headers untouched.
 */
export async function POST(req: NextRequest) {
  const API_URL =
    process.env.BACKEND_URL ??
    process.env.NEXT_PUBLIC_API_BASE_URL ??
    'http://localhost:8080';

  const backendUrl = `${API_URL.replace(/\/+$/, '')}/staff/cbt/extract-questions`;

  // Forward auth cookie and content-type (which carries the multipart boundary)
  const forwardHeaders = new Headers();
  const contentType = req.headers.get('content-type');
  if (contentType) forwardHeaders.set('content-type', contentType);

  const authorization = req.headers.get('authorization');
  if (authorization) forwardHeaders.set('authorization', authorization);

  // Forward cookies so the backend's JWT guard passes
  const cookie = req.headers.get('cookie');
  if (cookie) forwardHeaders.set('cookie', cookie);

  const upstream = await fetch(backendUrl, {
    method: 'POST',
    headers: forwardHeaders,
    body: req.body,          // stream — no buffering
    // @ts-expect-error — duplex is required when streaming a request body in Node 18+
    duplex: 'half',
  });

  const data = await upstream.json().catch(() => null);

  return NextResponse.json(data ?? { message: 'Upstream returned no JSON', error: 'Bad Gateway', statusCode: 502 }, {
    status: upstream.status,
  });
}

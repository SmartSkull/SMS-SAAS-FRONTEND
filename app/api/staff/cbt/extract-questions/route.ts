import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * Proxies the multipart/form-data file upload to the NestJS backend.
 *
 * We buffer the entire body here and re-send it with the original
 * Content-Type (which carries the multipart boundary). Streaming via
 * req.body does not work reliably on Vercel's edge — the body arrives
 * fully buffered by the time our handler runs anyway.
 */
export async function POST(req: NextRequest) {
  const backendRoot =
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    '';

  if (
    !backendRoot ||
    backendRoot.includes('vercel.app') ||
    backendRoot.includes('localhost:3000')
  ) {
    return NextResponse.json(
      {
        message:
          'BACKEND_URL is not configured. Set it in Vercel environment variables to point at your Railway backend.',
        error: 'Service Unavailable',
        statusCode: 503,
      },
      { status: 503 },
    );
  }

  const backendUrl = `${backendRoot.replace(/\/+$/, '')}/staff/cbt/extract-questions`;

  // Read the full body as an ArrayBuffer so we can forward it intact
  const bodyBuffer = await req.arrayBuffer();

  const forwardHeaders = new Headers();

  // Content-Type carries the multipart boundary — must be forwarded exactly
  const contentType = req.headers.get('content-type');
  if (contentType) forwardHeaders.set('content-type', contentType);

  const authorization = req.headers.get('authorization');
  if (authorization) forwardHeaders.set('authorization', authorization);

  const cookie = req.headers.get('cookie');
  if (cookie) forwardHeaders.set('cookie', cookie);

  try {
    const upstream = await fetch(backendUrl, {
      method: 'POST',
      headers: forwardHeaders,
      body: bodyBuffer,
    });

    const data = await upstream.json().catch(() => null);

    return NextResponse.json(
      data ?? {
        message: 'Backend returned no JSON',
        error: 'Bad Gateway',
        statusCode: 502,
      },
      { status: upstream.status },
    );
  } catch (err: any) {
    return NextResponse.json(
      {
        message: `Failed to reach backend at ${backendUrl}: ${err?.message ?? err}`,
        error: 'Bad Gateway',
        statusCode: 502,
      },
      { status: 502 },
    );
  }
}

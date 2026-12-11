import { NextRequest, NextResponse } from 'next/server';

const DEFAULT_ORIGIN =
  process.env.CODEPULSE_API_ORIGIN ||
  process.env.NEXT_PUBLIC_CODEPULSE_API_ORIGIN ||
  'http://localhost:3100';

function resolveBackendOrigin(req: NextRequest): string {
  const override = req.headers.get('x-codepulse-origin')?.trim();
  if (override) {
    try {
      const parsed = new URL(override);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.origin;
      }
    } catch {
      // fall through to default origin
    }
  }
  return DEFAULT_ORIGIN.replace(/\/+$/, '');
}

async function handleProxy(
  req: NextRequest,
  context: { params: { path: string[] } },
) {
  const { path } = context.params;
  const origin = resolveBackendOrigin(req);
  const targetPath = path.map((segment) => encodeURIComponent(segment)).join('/');
  const search = req.nextUrl.search;
  const targetUrl = `${origin}/api/v1/${targetPath}${search}`;

  const headers = new Headers();
  const authHeader = req.headers.get('authorization');
  if (authHeader) {
    headers.set('Authorization', authHeader);
  }
  const contentType = req.headers.get('content-type');
  if (contentType) {
    headers.set('Content-Type', contentType);
  }

  try {
    const body =
      req.method === 'GET' || req.method === 'HEAD'
        ? undefined
        : await req.text();

    const upstream = await fetch(targetUrl, {
      method: req.method,
      headers,
      body,
      cache: 'no-store',
    });

    const responseText = await upstream.text();
    return new NextResponse(responseText, {
      status: upstream.status,
      headers: {
        'Content-Type':
          upstream.headers.get('content-type') || 'application/json',
      },
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Unable to reach CodePulse backend';
    return NextResponse.json(
      {
        message: `Backend unreachable at ${origin} (${message}). Switch to Demo Mode or start Code-Pulse-V1.`,
      },
      { status: 502 },
    );
  }
}

export const GET = handleProxy;
export const POST = handleProxy;
export const PUT = handleProxy;
export const DELETE = handleProxy;

import { NextRequest, NextResponse } from 'next/server';

const DEFAULT_ORIGIN =
  process.env.CODEPULSE_API_ORIGIN ||
  process.env.NEXT_PUBLIC_CODEPULSE_API_ORIGIN ||
  'http://localhost:3100';

function resolveOrigin(req: NextRequest): string {
  const candidate =
    req.nextUrl.searchParams.get('origin')?.trim() ||
    req.headers.get('x-codepulse-origin')?.trim();

  if (candidate) {
    try {
      const parsed = new URL(candidate);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.origin;
      }
    } catch {
      // fall through
    }
  }
  return DEFAULT_ORIGIN.replace(/\/+$/, '');
}

export async function GET(req: NextRequest) {
  const origin = resolveOrigin(req);
  const configured = Boolean(
    process.env.CODEPULSE_API_ORIGIN?.trim() ||
      process.env.NEXT_PUBLIC_CODEPULSE_API_ORIGIN?.trim(),
  );
  const startedAt = Date.now();

  try {
    const upstream = await fetch(`${origin}/`, {
      method: 'GET',
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });

    const latencyMs = Date.now() - startedAt;
    const ready = upstream.ok;

    return NextResponse.json(
      {
        ready,
        configured,
        status: upstream.status,
        latencyMs,
        origin,
      },
      { status: ready ? 200 : 503 },
    );
  } catch (error) {
    const latencyMs = Date.now() - startedAt;
    const message =
      error instanceof Error ? error.message : 'Backend unreachable';

    return NextResponse.json(
      {
        ready: false,
        configured,
        status: 503,
        latencyMs,
        origin,
        error: message,
      },
      { status: 503 },
    );
  }
}

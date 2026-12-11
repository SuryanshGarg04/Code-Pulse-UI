'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Activity, Loader2, PlugZap, RefreshCw, Server } from 'lucide-react';
import { enterDemoMode, getSession, saveSession } from '@/lib/session';

interface HealthResponse {
  ready: boolean;
  configured?: boolean;
  status?: number;
  latencyMs?: number;
  origin?: string;
  error?: string;
}

export function BackendGate({ children }: { children: React.ReactNode }) {
  const [checking, setChecking] = useState(true);
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<'demo' | 'live'>('demo');
  const [origin, setOrigin] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [lastError, setLastError] = useState<string | null>(null);
  const startedAtRef = useRef<number>(Date.now());
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const pingOnce = useCallback(async (targetOrigin: string): Promise<boolean> => {
    setAttempts((prev) => prev + 1);
    try {
      const res = await fetch(
        `/api/health?origin=${encodeURIComponent(targetOrigin)}`,
        { cache: 'no-store' },
      );
      const data = (await res.json()) as HealthResponse;
      if (res.ok && data.ready) {
        setLastError(null);
        setReady(true);
        setChecking(false);
        return true;
      }
      setLastError(
        data.error || `Backend responded with HTTP ${data.status ?? res.status}`,
      );
      return false;
    } catch (err) {
      setLastError(
        err instanceof Error ? err.message : 'Waiting for backend response...',
      );
      return false;
    }
  }, []);

  const runWakeupLoop = useCallback(async () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    const session = getSession();
    const isRemoteHost =
      typeof window !== 'undefined' &&
      window.location.hostname !== 'localhost' &&
      window.location.hostname !== '127.0.0.1';

    if (
      session.mode === 'demo' ||
      (isRemoteHost && session.apiBaseUrl.includes('localhost'))
    ) {
      try {
        const res = await fetch('/api/health', { cache: 'no-store' });
        const data = (await res.json()) as HealthResponse;
        if (data.configured && data.origin && !data.origin.includes('localhost')) {
          saveSession({
            mode: 'live',
            apiBaseUrl: data.origin,
            accessToken: session.mode === 'live' ? session.accessToken : undefined,
            client: session.mode === 'live' && session.accessToken ? session.client : undefined,
            profile: session.mode === 'live' && session.accessToken ? session.profile : undefined,
          });
          return;
        }
      } catch {
        // fall through
      }
    }

    setMode(session.mode);
    setOrigin(session.apiBaseUrl);

    if (session.mode === 'demo') {
      setReady(true);
      setChecking(false);
      return;
    }

    setReady(false);
    setChecking(true);
    setAttempts(0);
    startedAtRef.current = Date.now();
    setElapsedSec(0);

    let active = true;
    const step = async () => {
      if (!active) return;
      const ok = await pingOnce(session.apiBaseUrl);
      if (!ok && active) {
        timerRef.current = setTimeout(step, 3000);
      }
    };

    void step();

    return () => {
      active = false;
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [pingOnce]);

  useEffect(() => {
    let cleanup: (() => void) | undefined;
    void runWakeupLoop().then((fn) => {
      cleanup = fn;
    });

    const onSessionChange = () => {
      void runWakeupLoop();
    };
    window.addEventListener('codepulse-session-change', onSessionChange);

    return () => {
      cleanup?.();
      window.removeEventListener('codepulse-session-change', onSessionChange);
    };
  }, [runWakeupLoop]);

  useEffect(() => {
    if (!checking || mode !== 'live') return;
    const interval = setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - startedAtRef.current) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [checking, mode]);

  if (mode === 'demo' || ready) {
    return <>{children}</>;
  }

  return (
    <div
      className="card stack-md"
      style={{
        maxWidth: 540,
        margin: '56px auto',
        padding: 32,
        textAlign: 'center',
        borderColor: 'var(--border-strong)',
      }}
    >
      <div style={{ display: 'grid', placeItems: 'center' }}>
        <span className="brand-icon" style={{ width: 48, height: 48, borderRadius: 12 }}>
          <Activity size={24} />
        </span>
      </div>

      <div className="stack-sm" style={{ gap: 6 }}>
        <h1 className="card-title" style={{ fontSize: 21 }}>
          Waking Up CodePulse Backend
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
          Pinging backend health endpoint before opening the workspace. Render free-tier
          services can take 30–50 seconds to wake from sleep.
        </p>
      </div>

      <div
        style={{
          padding: '12px 14px',
          borderRadius: 10,
          background: 'var(--bg-inset)',
          border: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          fontSize: 13,
        }}
      >
        <span className="row-wrap" style={{ color: 'var(--text)' }}>
          <Server size={14} color="#38bdf8" />
          <code className="mono">{origin}</code>
        </span>
        <span className="row-wrap" style={{ color: 'var(--text-muted)' }}>
          <Loader2 size={14} className="spin" color="#38bdf8" />
          <span>
            Attempt {attempts} · {elapsedSec}s
          </span>
        </span>
      </div>

      {lastError ? (
        <p className="mono" style={{ fontSize: 12, color: 'var(--text-dim)' }}>
          {lastError}
        </p>
      ) : null}

      <div className="row-wrap" style={{ justifyContent: 'center', paddingTop: 4 }}>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => void pingOnce(origin)}
        >
          <RefreshCw size={15} />
          Retry Ping Now
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => enterDemoMode(origin)}
        >
          <PlugZap size={15} />
          Continue in Demo Mode
        </button>
      </div>
    </div>
  );
}

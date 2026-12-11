'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { completeOAuthCallback } from '@/lib/api';

function CallbackHandler() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Exchanging GitHub OAuth code for session token...');

  useEffect(() => {
    const code = searchParams.get('code');
    const state = searchParams.get('state');

    if (!code || !state) {
      setStatus('error');
      setMessage('Missing code or state parameter from GitHub callback.');
      return;
    }

    let cancelled = false;
    completeOAuthCallback(code, state)
      .then((result) => {
        if (cancelled) return;
        setStatus('success');
        setMessage(
          `Signed in as ${result.client.githubUsername || result.client.email}. Redirecting to dashboard...`,
        );
        setTimeout(() => {
          router.replace('/dashboard');
        }, 900);
      })
      .catch((err) => {
        if (cancelled) return;
        setStatus('error');
        setMessage(
          err instanceof Error ? err.message : 'GitHub OAuth callback failed.',
        );
      });

    return () => {
      cancelled = true;
    };
  }, [searchParams, router]);

  return (
    <div
      className="card stack-md"
      style={{ maxWidth: 520, margin: '48px auto', textAlign: 'center', padding: 32 }}
    >
      <div style={{ display: 'grid', placeItems: 'center' }}>
        {status === 'loading' ? (
          <Loader2 size={36} color="#38bdf8" className="spin" />
        ) : status === 'success' ? (
          <CheckCircle2 size={36} color="#22c55e" />
        ) : (
          <XCircle size={36} color="#ef4444" />
        )}
      </div>

      <h1 className="card-title" style={{ fontSize: 20 }}>
        {status === 'loading'
          ? 'Completing GitHub Sign-In'
          : status === 'success'
            ? 'Authentication Successful'
            : 'Authentication Failed'}
      </h1>

      <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>{message}</p>

      {status !== 'loading' ? (
        <div className="row-wrap" style={{ justifyContent: 'center', paddingTop: 8 }}>
          <Link href="/dashboard" className="btn btn-primary">
            Go to Dashboard
          </Link>
          <Link href="/" className="btn btn-secondary">
            Back to Overview
          </Link>
        </div>
      ) : null}
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="card" style={{ maxWidth: 520, margin: '48px auto', textAlign: 'center' }}>
          Loading authentication callback...
        </div>
      }
    >
      <CallbackHandler />
    </Suspense>
  );
}

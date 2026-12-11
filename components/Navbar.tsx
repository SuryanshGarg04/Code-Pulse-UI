'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  Activity,
  GitBranch,
  Github,
  LayoutDashboard,
  LogOut,
  PlugZap,
  RotateCcw,
  Settings2,
  X,
} from 'lucide-react';
import { fetchGithubProfile, getOAuthUrl } from '@/lib/api';
import { resetDemoState } from '@/lib/demo-data';
import {
  clearLiveSession,
  DEFAULT_BACKEND_ORIGIN,
  enterDemoMode,
  getSession,
  saveSession,
} from '@/lib/session';
import type { CodePulseSession } from '@/lib/types';
import { Badge } from './ui/Badge';

export function Navbar() {
  const pathname = usePathname();
  const [session, setSession] = useState<CodePulseSession>({
    mode: 'demo',
    apiBaseUrl: DEFAULT_BACKEND_ORIGIN,
  });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [originInput, setOriginInput] = useState(DEFAULT_BACKEND_ORIGIN);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => {
      const current = getSession();
      setSession(current);
      setOriginInput(current.apiBaseUrl);
      if (current.mode === 'live' && current.accessToken && !current.profile) {
        void fetchGithubProfile()
          .then((profile) => {
            saveSession({ ...current, profile });
          })
          .catch(() => {});
      }
    };
    sync();
    window.addEventListener('codepulse-session-change', sync);
    return () => window.removeEventListener('codepulse-session-change', sync);
  }, []);

  async function handleLiveSignIn() {
    setAuthError(null);
    setAuthLoading(true);
    try {
      const next = clearLiveSession(originInput.trim() || DEFAULT_BACKEND_ORIGIN);
      setSession(next);
      const { authorizationUrl } = await getOAuthUrl();
      window.location.href = authorizationUrl;
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : 'Failed to start GitHub OAuth',
      );
      setAuthLoading(false);
    }
  }

  function handleSaveDemo() {
    const next = enterDemoMode(originInput.trim() || DEFAULT_BACKEND_ORIGIN);
    setSession(next);
    setAuthError(null);
    setSettingsOpen(false);
  }

  function handleSaveOriginOnly() {
    const current = getSession();
    const next = saveSession({
      ...current,
      apiBaseUrl: originInput.trim() || DEFAULT_BACKEND_ORIGIN,
    });
    setSession(next);
    setSettingsOpen(false);
  }

  function handleResetDemo() {
    resetDemoState();
    window.location.reload();
  }

  const navItems = [
    { href: '/', label: 'Overview', icon: Activity },
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/connect', label: 'Connect Branch', icon: GitBranch },
  ];

  return (
    <>
      <header className="navbar">
        <div className="container navbar-inner">
          <div className="row-wrap" style={{ gap: 24 }}>
            <Link href="/" className="brand">
              <span className="brand-icon">
                <Activity size={18} />
              </span>
              <span>CodePulse</span>
            </Link>

            <nav className="nav-links">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === '/'
                    ? pathname === '/'
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`nav-link ${active ? 'active' : ''}`}
                  >
                    <Icon size={15} />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="nav-right">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setSettingsOpen(true)}
              title="Configure Demo Mode or Code-Pulse-V1 backend URL"
            >
              <Settings2 size={14} />
              {session.mode === 'demo' ? (
                <Badge tone="purple">Demo Mode</Badge>
              ) : session.accessToken ? (
                <Badge tone="good">Live API</Badge>
              ) : (
                <Badge tone="warn">Live (Signed Out)</Badge>
              )}
            </button>

            {session.client?.githubUsername &&
            (session.mode === 'demo' || Boolean(session.accessToken)) ? (
              <div className="row-wrap" style={{ gap: 6 }}>
                <Link
                  href="/dashboard"
                  className="btn btn-secondary btn-sm"
                  style={{ gap: 8 }}
                >
                  {session.profile?.avatarUrl ? (
                    <img
                      src={session.profile.avatarUrl}
                      alt={session.client.githubUsername}
                      width={18}
                      height={18}
                      style={{ borderRadius: '50%' }}
                    />
                  ) : (
                    <Github size={15} />
                  )}
                  <span>
                    {session.profile?.name || `@${session.client.githubUsername}`}
                  </span>
                </Link>
                {session.mode === 'live' ? (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    title="Sign out"
                    onClick={() => {
                      const next = clearLiveSession(session.apiBaseUrl);
                      setSession(next);
                    }}
                  >
                    <LogOut size={14} />
                  </button>
                ) : null}
              </div>
            ) : (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setSettingsOpen(true)}
              >
                <Github size={15} />
                <span>Connect GitHub</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {settingsOpen ? (
        <div className="modal-backdrop" onClick={() => setSettingsOpen(false)}>
          <div className="modal-panel stack-md" onClick={(e) => e.stopPropagation()}>
            <div className="row-between">
              <div>
                <h2 className="card-title" style={{ fontSize: 18 }}>
                  Backend &amp; Session Mode
                </h2>
                <p className="card-subtitle">
                  Use built-in Demo Mode or connect your local Code-Pulse-V1 NestJS server.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setSettingsOpen(false)}
              >
                <X size={16} />
              </button>
            </div>

            {authError ? <div className="alert alert-bad">{authError}</div> : null}

            <div>
              <label className="label" htmlFor="backend-origin">
                Code-Pulse-V1 API Origin
              </label>
              <input
                id="backend-origin"
                className="input mono"
                value={originInput}
                onChange={(e) => setOriginInput(e.target.value)}
                placeholder="http://localhost:3001"
              />
              <p style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 6 }}>
                Requests are proxied through <code className="mono">/api/proxy/*</code> to{' '}
                <code className="mono">/api/v1/*</code> on this origin to avoid CORS issues.
              </p>
            </div>

            <div className="stack-sm">
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleLiveSignIn}
                disabled={authLoading}
              >
                <Github size={16} />
                {authLoading
                  ? 'Requesting GitHub OAuth URL...'
                  : 'Sign in with GitHub (Live Backend)'}
              </button>

              <div className="grid-2" style={{ gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleSaveDemo}
                >
                  <PlugZap size={15} />
                  Switch to Demo Mode
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleSaveOriginOnly}
                >
                  Save URL Only
                </button>
              </div>

              {session.mode === 'demo' ? (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={handleResetDemo}
                >
                  <RotateCcw size={14} />
                  Reset Demo Sandbox Data
                </button>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

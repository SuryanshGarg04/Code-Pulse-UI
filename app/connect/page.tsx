'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Database,
  GitBranch,
  Loader2,
  ShieldAlert,
  Webhook,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import {
  connectWorkspaceBranch,
  fetchBranches,
  fetchIndexStatus,
  fetchRepositories,
} from '@/lib/api';
import { getIndexStatusTone, shortSha } from '@/lib/metrics';
import type {
  ConnectRepoResult,
  RepoIndexStatus,
  SlimGithubBranch,
  SlimGithubRepository,
} from '@/lib/types';

function ConnectForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialWorkspace = searchParams.get('workspace') || '';
  const initialBranch = searchParams.get('branch') || '';

  const [repos, setRepos] = useState<SlimGithubRepository[]>([]);
  const [workspace, setWorkspace] = useState(initialWorkspace);
  const [branches, setBranches] = useState<SlimGithubBranch[]>([]);
  const [branch, setBranch] = useState(initialBranch);
  const [webhookUrl, setWebhookUrl] = useState('');
  const [currentStatus, setCurrentStatus] = useState<RepoIndexStatus | null>(null);
  const [loadingBranches, setLoadingBranches] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<ConnectRepoResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchRepositories(1, 30)
      .then((res) => {
        setRepos(res.items);
        if (!initialWorkspace && res.items[0]) {
          setWorkspace(res.items[0].fullName);
          if (!initialBranch) {
            setBranch(res.items[0].defaultBranch);
          }
        }
      })
      .catch(() => {
        // User can still enter workspace manually
      });
  }, [initialWorkspace, initialBranch]);

  useEffect(() => {
    const parts = workspace.trim().split('/');
    if (parts.length !== 2 || !parts[0] || !parts[1]) {
      setBranches([]);
      return;
    }
    const [owner, repo] = parts;
    let cancelled = false;
    setLoadingBranches(true);
    fetchBranches(owner, repo)
      .then((res) => {
        if (cancelled) return;
        setBranches(res.items);
        if (!branch && res.items[0]) {
          setBranch(res.items[0].name);
        }
      })
      .catch(() => {
        if (!cancelled) setBranches([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingBranches(false);
      });

    return () => {
      cancelled = true;
    };
  }, [workspace, branch]);

  useEffect(() => {
    const parts = workspace.trim().split('/');
    if (parts.length !== 2 || !parts[0] || !parts[1] || !branch.trim()) {
      setCurrentStatus(null);
      return;
    }
    const [owner, repo] = parts;
    let cancelled = false;
    fetchIndexStatus(owner, repo, branch.trim())
      .then((st) => {
        if (!cancelled) setCurrentStatus(st);
      })
      .catch(() => {
        if (!cancelled) setCurrentStatus(null);
      });

    return () => {
      cancelled = true;
    };
  }, [workspace, branch]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);

    if (!workspace.includes('/')) {
      setError('Workspace must be in owner/repo format.');
      return;
    }
    if (!branch.trim()) {
      setError('Please select or enter a branch name.');
      return;
    }

    setSubmitting(true);
    const [owner = '', repo = ''] = workspace.trim().split('/');
    const branchName = branch.trim();

    const pollInterval = setInterval(() => {
      if (!owner || !repo || !branchName) return;
      void fetchIndexStatus(owner, repo, branchName)
        .then((st) => setCurrentStatus(st))
        .catch(() => {});
    }, 3000);

    try {
      const res = await connectWorkspaceBranch({
        workspace: workspace.trim(),
        branch: branchName,
        webhookUrl: webhookUrl.trim() || undefined,
      });
      setResult(res);
      setCurrentStatus({
        owner: res.owner,
        repo: res.repo,
        branch: res.branch,
        status: res.indexStatus,
        indexedSha: res.indexedSha,
        fileCount: res.fileCount,
        chunkCount: res.chunkCount,
        webhookId: res.webhookId,
        webhookUrl: res.webhookUrl,
        lastIndexedAt: new Date().toISOString(),
      });
      router.push('/dashboard');
    } catch (err) {
      const latest = await fetchIndexStatus(owner, repo, branchName).catch(() => null);
      if (latest && (latest.status === 'ready' || latest.status === 'partial')) {
        setCurrentStatus(latest);
        router.push('/dashboard');
        return;
      }
      if (latest && latest.status === 'indexing') {
        setCurrentStatus(latest);
        return;
      }
      setError(
        err instanceof Error ? err.message : 'Failed to connect repository branch.',
      );
    } finally {
      clearInterval(pollInterval);
      setSubmitting(false);
    }
  }

  return (
    <div className="stack-lg" style={{ maxWidth: 820, margin: '0 auto' }}>
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="page-title">Connect Repository Branch</h1>
          <p className="page-desc">
            3-stage onboarding: select workspace, register push webhook, and build RAG vector index.
          </p>
        </div>
      </div>

      {/* 3-Stage Onboarding Stepper */}
      <div className="grid-3" style={{ gap: 10 }}>
        {[
          {
            step: '01',
            title: 'Select Workspace',
            done: Boolean(workspace.includes('/') && branch.trim()),
            active: !submitting && !result,
          },
          {
            step: '02',
            title: 'Register Webhook',
            done: Boolean(result?.webhookId),
            active: submitting,
          },
          {
            step: '03',
            title: 'Full RAG Index',
            done: Boolean(result && (result.indexStatus === 'ready' || result.indexStatus === 'partial')),
            active: submitting,
          },
        ].map((st) => (
          <div
            key={st.step}
            className="card"
            style={{
              padding: '12px 14px',
              borderColor: st.done
                ? 'rgba(34, 197, 94, 0.45)'
                : st.active
                  ? 'var(--accent)'
                  : 'var(--border)',
            }}
          >
            <div className="row-between" style={{ marginBottom: 2 }}>
              <span className="mono" style={{ fontSize: 11, color: 'var(--text-dim)' }}>
                STAGE {st.step}
              </span>
              <Badge tone={st.done ? 'good' : st.active ? 'info' : 'neutral'}>
                {st.done ? 'Done' : st.active ? 'Active' : 'Pending'}
              </Badge>
            </div>
            <div style={{ fontSize: 14, fontWeight: 600 }}>{st.title}</div>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="card stack-md">
        {repos.length > 0 ? (
          <div>
            <label className="label" htmlFor="repo-select">
              Quick Select GitHub Repository
            </label>
            <select
              id="repo-select"
              className="select"
              value={repos.some((r) => r.fullName === workspace) ? workspace : ''}
              onChange={(e) => {
                const selected = repos.find((r) => r.fullName === e.target.value);
                setWorkspace(e.target.value);
                if (selected) {
                  setBranch(selected.defaultBranch);
                }
                setResult(null);
              }}
            >
              <option value="">— Select repository or type below —</option>
              {repos.map((r) => (
                <option key={r.fullName} value={r.fullName}>
                  {r.fullName} ({r.private ? 'private' : 'public'})
                </option>
              ))}
            </select>
          </div>
        ) : null}

        <div className="grid-2">
          <div>
            <label className="label" htmlFor="workspace-input">
              Workspace (<code className="mono">owner/repo</code>)
            </label>
            <input
              id="workspace-input"
              className="input mono"
              placeholder="suryansh-dev/Code-Pulse-V1"
              value={workspace}
              onChange={(e) => setWorkspace(e.target.value)}
            />
          </div>

          <div>
            <label className="label" htmlFor="branch-input">
              Branch {loadingBranches ? '(loading...)' : ''}
            </label>
            {branches.length > 0 ? (
              <select
                id="branch-input"
                className="select mono"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
              >
                {branches.map((b) => (
                  <option key={b.name} value={b.name}>
                    {b.name} {b.protected ? '(protected)' : ''}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id="branch-input"
                className="input mono"
                placeholder="main"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
              />
            )}
          </div>
        </div>

        <div>
          <label className="label" htmlFor="webhook-input">
            Webhook URL Override (optional — defaults to server{' '}
            <code className="mono">PUBLIC_WEBHOOK_URL</code>)
          </label>
          <input
            id="webhook-input"
            className="input mono"
            placeholder="https://your-public-host/api/v1/github/webhook"
            value={webhookUrl}
            onChange={(e) => setWebhookUrl(e.target.value)}
          />
        </div>

        {currentStatus ? (
          <div
            style={{
              padding: '12px 14px',
              borderRadius: 10,
              background: 'var(--bg-inset)',
              border: '1px solid var(--border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <div className="row-wrap" style={{ fontSize: 13 }}>
              <Database size={15} color="#38bdf8" />
              <span>Current Index Status:</span>
              <Badge tone={getIndexStatusTone(currentStatus.status)}>
                {currentStatus.status}
              </Badge>
              {currentStatus.fileCount != null ? (
                <span style={{ color: 'var(--text-muted)' }}>
                  {currentStatus.fileCount} files · {currentStatus.chunkCount ?? 0} chunks
                </span>
              ) : null}
            </div>
            {currentStatus.indexedSha ? (
              <span className="sha-pill">{shortSha(currentStatus.indexedSha)}</span>
            ) : null}
          </div>
        ) : null}

        {error ? (
          <div className="alert alert-bad">
            <ShieldAlert size={16} style={{ marginTop: 2, flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        ) : null}

        <div className="row-between" style={{ paddingTop: 4, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 12.5, color: 'var(--text-dim)' }}>
            Endpoint: <code className="mono">POST /api/v1/repo-index/connect</code>
          </span>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 size={16} className="spin" />
                Registering Webhook &amp; Indexing...
              </>
            ) : (
              <>
                <Webhook size={16} />
                Connect &amp; Index Branch
              </>
            )}
          </button>
        </div>
      </form>

      {result ? (
        <div className="card stack-md" style={{ borderColor: 'rgba(34, 197, 94, 0.45)' }}>
          <div className="row-between">
            <div className="row-wrap">
              <CheckCircle2 size={20} color="#22c55e" />
              <h2 className="card-title">{result.message}</h2>
            </div>
            <Badge tone={getIndexStatusTone(result.indexStatus)}>
              {result.indexStatus}
            </Badge>
          </div>

          <div className="grid-4">
            <div>
              <div className="stat-label">Webhook ID</div>
              <div className="mono" style={{ fontSize: 16, marginTop: 4 }}>
                {result.webhookId ?? '—'}
              </div>
            </div>
            <div>
              <div className="stat-label">Indexed SHA</div>
              <div className="mono" style={{ fontSize: 16, marginTop: 4 }}>
                {shortSha(result.indexedSha)}
              </div>
            </div>
            <div>
              <div className="stat-label">Files Indexed</div>
              <div style={{ fontSize: 18, fontWeight: 700, marginTop: 4 }}>
                {result.fileCount ?? 0}
              </div>
            </div>
            <div>
              <div className="stat-label">Vector Chunks</div>
              <div style={{ fontSize: 18, fontWeight: 700, marginTop: 4 }}>
                {result.chunkCount ?? 0}
              </div>
            </div>
          </div>

          <div className="row-wrap">
            <Link
              href={`/repos/${encodeURIComponent(result.owner)}/${encodeURIComponent(result.repo)}/branches/${encodeURIComponent(result.branch)}/runs`}
              className="btn btn-primary btn-sm"
            >
              <GitBranch size={14} />
              Open Branch Runs
              <ArrowRight size={14} />
            </Link>
            <Link href="/dashboard" className="btn btn-secondary btn-sm">
              Back to Dashboard
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function ConnectPage() {
  return (
    <Suspense
      fallback={<div className="card">Loading branch connection wizard...</div>}
    >
      <ConnectForm />
    </Suspense>
  );
}

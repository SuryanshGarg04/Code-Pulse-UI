'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Database,
  GitBranch,
  Github,
  Lock,
  Plus,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import {
  fetchBranchRuns,
  fetchIndexStatus,
  fetchRepositories,
  getDemoDashboardSnapshot,
} from '@/lib/api';
import {
  computeCompositeScore,
  formatRelativeTime,
  getIndexStatusTone,
  getQualityGate,
  shortSha,
} from '@/lib/metrics';
import { getSession } from '@/lib/session';
import type {
  PushAnalysisRun,
  RepoIndexStatus,
  SlimGithubRepository,
} from '@/lib/types';

export default function DashboardPage() {
  const [repos, setRepos] = useState<SlimGithubRepository[]>([]);
  const [statuses, setStatuses] = useState<Record<string, RepoIndexStatus>>({});
  const [recentRuns, setRecentRuns] = useState<PushAnalysisRun[]>([]);
  const [mode, setMode] = useState<'demo' | 'live'>('demo');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadDashboard() {
    setLoading(true);
    setError(null);
    const session = getSession();
    setMode(session.mode);

    if (session.mode === 'live' && !session.accessToken) {
      setRepos([]);
      setStatuses({});
      setRecentRuns([]);
      setLoading(false);
      return;
    }

    try {
      const repoRes = await fetchRepositories(1, 20);
      setRepos(repoRes.items);

      if (session.mode === 'demo') {
        const snap = getDemoDashboardSnapshot();
        const statusMap: Record<string, RepoIndexStatus> = {};
        for (const repo of repoRes.items) {
          const match = snap.indexes.find(
            (idx) =>
              idx.owner === repo.owner &&
              idx.repo === repo.name &&
              idx.branch === repo.defaultBranch,
          );
          statusMap[repo.fullName] = match ?? {
            owner: repo.owner,
            repo: repo.name,
            branch: repo.defaultBranch,
            status: 'missing',
          };
        }
        setStatuses(statusMap);
        setRecentRuns(snap.runs);
      } else {
        const statusPairs = await Promise.all(
          repoRes.items.map(async (repo) => {
            try {
              const st = await fetchIndexStatus(
                repo.owner,
                repo.name,
                repo.defaultBranch,
              );
              return [repo.fullName, st] as const;
            } catch {
              return [
                repo.fullName,
                {
                  owner: repo.owner,
                  repo: repo.name,
                  branch: repo.defaultBranch,
                  status: 'missing',
                } satisfies RepoIndexStatus,
              ] as const;
            }
          }),
        );
        const statusMap = Object.fromEntries(statusPairs);
        setStatuses(statusMap);

        const connectedRepos = repoRes.items.filter((r) => {
          const st = statusMap[r.fullName]?.status;
          return st && st !== 'missing';
        });

        const runsNested = await Promise.all(
          connectedRepos.slice(0, 6).map(async (repo) => {
            try {
              return await fetchBranchRuns(
                repo.owner,
                repo.name,
                repo.defaultBranch,
              );
            } catch {
              return [] as PushAnalysisRun[];
            }
          }),
        );
        setRecentRuns(
          runsNested
            .flat()
            .sort(
              (a, b) =>
                new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
            ),
        );
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load dashboard data.',
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadDashboard();
    const onSessionChange = () => void loadDashboard();
    window.addEventListener('codepulse-session-change', onSessionChange);
    return () => window.removeEventListener('codepulse-session-change', onSessionChange);
  }, []);

  const metrics = useMemo(() => {
    const statusList = Object.values(statuses);
    const connectedCount = statusList.filter(
      (s) => s.status !== 'missing',
    ).length;
    const totalChunks = statusList.reduce(
      (sum, s) => sum + (s.chunkCount ?? 0),
      0,
    );
    const scores = recentRuns
      .map((r) => computeCompositeScore(r.finalReport?.domainReports))
      .filter((v): v is number => v !== null);
    const avgScore =
      scores.length > 0
        ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2)
        : '—';

    return {
      repoCount: repos.length,
      connectedCount,
      totalChunks,
      runCount: recentRuns.length,
      avgScore,
    };
  }, [repos, statuses, recentRuns]);

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-title">Workspace Dashboard</h1>
          <p className="page-desc">
            Monitor branch RAG indexes, GitHub webhooks, and push-triggered LangGraph reviews.
          </p>
        </div>

        <div className="row-wrap">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => void loadDashboard()}
            disabled={loading}
          >
            <RefreshCw size={15} />
            Refresh
          </button>
          <Link href="/connect" className="btn btn-primary">
            <Plus size={16} />
            Connect Branch
          </Link>
        </div>
      </div>

      {mode === 'live' && !getSession().accessToken ? (
        <div className="card stack-sm" style={{ padding: 28, textAlign: 'center' }}>
          <div style={{ display: 'grid', placeItems: 'center' }}>
            <Github size={32} color="#38bdf8" />
          </div>
          <h2 className="card-title">Sign in to your Live CodePulse Backend</h2>
          <p className="card-subtitle">
            Live API mode is active, but no JWT access token is stored yet. Click
            &ldquo;Connect GitHub&rdquo; in the top bar or switch to Demo Mode to explore.
          </p>
        </div>
      ) : null}

      {error ? (
        <div className="alert alert-bad">
          <ShieldAlert size={16} style={{ marginTop: 2, flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      ) : null}

      {/* KPI Cards */}
      <section className="grid-4">
        <div className="card">
          <div className="stat-label">Connected Branches</div>
          <div className="stat-value">
            {metrics.connectedCount}
            <span style={{ fontSize: 15, color: 'var(--text-dim)', fontWeight: 500 }}>
              {' '}
              / {metrics.repoCount}
            </span>
          </div>
        </div>
        <div className="card">
          <div className="stat-label">Indexed Vector Chunks</div>
          <div className="stat-value">{metrics.totalChunks.toLocaleString()}</div>
        </div>
        <div className="card">
          <div className="stat-label">Push Analysis Runs</div>
          <div className="stat-value">{metrics.runCount}</div>
        </div>
        <div className="card">
          <div className="stat-label">Avg Composite Score</div>
          <div className="stat-value" style={{ color: '#4ade80' }}>
            {metrics.avgScore}
            {metrics.avgScore !== '—' ? (
              <span style={{ fontSize: 15, color: 'var(--text-dim)', fontWeight: 500 }}>
                {' '}
                / 5.0
              </span>
            ) : null}
          </div>
        </div>
      </section>

      {/* Repositories Grid */}
      <section className="stack-md">
        <div className="row-between">
          <h2 className="card-title" style={{ fontSize: 18 }}>
            GitHub Repositories
          </h2>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            Showing default branch index health
          </span>
        </div>

        {loading ? (
          <div className="card" style={{ color: 'var(--text-muted)' }}>
            Loading repositories and index statuses...
          </div>
        ) : repos.length === 0 ? (
          <div className="card" style={{ color: 'var(--text-muted)' }}>
            No repositories loaded.
          </div>
        ) : (
          <div className="grid-2">
            {repos.map((repo) => {
              const status = statuses[repo.fullName];
              const statusVal = status?.status ?? 'missing';
              const tone = getIndexStatusTone(statusVal);

              return (
                <div key={repo.fullName} className="card card-interactive stack-md">
                  <div className="row-between">
                    <div>
                      <div className="row-wrap">
                        <span style={{ fontWeight: 600, fontSize: 16 }}>
                          {repo.fullName}
                        </span>
                        {repo.private ? (
                          <Badge tone="neutral">
                            <Lock size={11} />
                            Private
                          </Badge>
                        ) : null}
                      </div>
                      <div className="row-wrap" style={{ marginTop: 6 }}>
                        <span className="sha-pill">
                          <GitBranch size={12} />
                          {repo.defaultBranch}
                        </span>
                        {status?.indexedSha ? (
                          <span className="sha-pill">{shortSha(status.indexedSha)}</span>
                        ) : null}
                      </div>
                    </div>

                    <Badge tone={tone}>{statusVal}</Badge>
                  </div>

                  <div
                    className="row-between"
                    style={{ fontSize: 13, color: 'var(--text-muted)' }}
                  >
                    <span className="row-wrap">
                      <Database size={14} />
                      {status?.fileCount != null
                        ? `${status.fileCount} files · ${status.chunkCount ?? 0} chunks`
                        : 'Not indexed yet'}
                    </span>
                    <span>
                      {status?.lastIndexedAt
                        ? `Indexed ${formatRelativeTime(status.lastIndexedAt)}`
                        : repo.updatedAt
                          ? `Updated ${formatRelativeTime(repo.updatedAt)}`
                          : ''}
                    </span>
                  </div>

                  <div className="row-wrap">
                    <Link
                      href={`/repos/${encodeURIComponent(repo.owner)}/${encodeURIComponent(repo.name)}/branches/${encodeURIComponent(repo.defaultBranch)}/runs`}
                      className="btn btn-secondary btn-sm"
                    >
                      Branch &amp; Runs
                      <ArrowRight size={14} />
                    </Link>
                    <Link
                      href={`/connect?workspace=${encodeURIComponent(repo.fullName)}&branch=${encodeURIComponent(repo.defaultBranch)}`}
                      className="btn btn-ghost btn-sm"
                    >
                      {statusVal === 'missing' ? 'Connect Branch' : 'Re-index / Config'}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Recent Runs Table */}
      <section className="card stack-md">
        <div className="row-between">
          <div>
            <h2 className="card-title" style={{ fontSize: 18 }}>
              Recent Push Analysis Runs
            </h2>
            <p className="card-subtitle">
              Latest LangGraph multi-agent reviews across connected branches
            </p>
          </div>
        </div>

        {recentRuns.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
            No analysis runs yet. Connect a branch and push a commit (or simulate a push in Demo Mode).
          </p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Repository / Branch</th>
                  <th>Commit Range</th>
                  <th>Composite</th>
                  <th>Findings (H/M/L)</th>
                  <th>Gate</th>
                  <th>When</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {recentRuns.map((run) => {
                  const composite = computeCompositeScore(
                    run.finalReport?.domainReports,
                  );
                  const gate = getQualityGate(run.finalReport);
                  const sev = run.finalReport?.counts?.severity ?? {
                    high: 0,
                    medium: 0,
                    low: 0,
                  };

                  return (
                    <tr key={run._id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>
                          {run.owner}/{run.repo}
                        </div>
                        <div className="mono" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          {run.branch}
                        </div>
                      </td>
                      <td>
                        <span className="sha-pill">
                          {shortSha(run.beforeSha)}..{shortSha(run.afterSha)}
                        </span>
                      </td>
                      <td>
                        <strong style={{ fontSize: 15 }}>
                          {composite != null ? composite.toFixed(2) : '—'}
                        </strong>
                      </td>
                      <td>
                        <div className="row-wrap">
                          <Badge tone={sev.high > 0 ? 'bad' : 'neutral'}>H {sev.high}</Badge>
                          <Badge tone={sev.medium > 0 ? 'warn' : 'neutral'}>M {sev.medium}</Badge>
                          <Badge tone="info">L {sev.low}</Badge>
                        </div>
                      </td>
                      <td>
                        <Badge tone={gate.tone}>{gate.status}</Badge>
                      </td>
                      <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                        {formatRelativeTime(run.createdAt)}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <Link
                          href={`/repos/${encodeURIComponent(run.owner)}/${encodeURIComponent(run.repo)}/runs/${encodeURIComponent(run._id)}`}
                          className="btn btn-secondary btn-sm"
                        >
                          Inspect
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

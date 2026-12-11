'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  Activity,
  ChevronRight,
  Database,
  GitBranch,
  Play,
  RefreshCw,
  ShieldAlert,
  Webhook,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import {
  fetchBranchRuns,
  fetchIndexStatus,
  triggerDemoPushAnalysis,
} from '@/lib/api';
import {
  computeCompositeScore,
  formatRelativeTime,
  getIndexStatusTone,
  getQualityGate,
  shortSha,
} from '@/lib/metrics';
import { getSession } from '@/lib/session';
import type { PushAnalysisRun, RepoIndexStatus } from '@/lib/types';

export default function BranchRunsPage({
  params,
}: {
  params: { owner: string; repo: string; branch: string };
}) {
  const owner = decodeURIComponent(params.owner);
  const repo = decodeURIComponent(params.repo);
  const branch = decodeURIComponent(params.branch);

  const [indexStatus, setIndexStatus] = useState<RepoIndexStatus | null>(null);
  const [runs, setRuns] = useState<PushAnalysisRun[]>([]);
  const [mode, setMode] = useState<'demo' | 'live'>('demo');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadData() {
    setLoading(true);
    setError(null);
    setMode(getSession().mode);
    try {
      const [statusRes, runsRes] = await Promise.all([
        fetchIndexStatus(owner, repo, branch),
        fetchBranchRuns(owner, repo, branch),
      ]);
      setIndexStatus(statusRes);
      setRuns(runsRes);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load branch runs.',
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [owner, repo, branch]);

  function handleSimulatePush() {
    const newRun = triggerDemoPushAnalysis(owner, repo, branch);
    setRuns((prev) => [newRun, ...prev]);
    void fetchIndexStatus(owner, repo, branch).then(setIndexStatus);
  }

  const chunkDensity =
    indexStatus?.fileCount && indexStatus.chunkCount
      ? (indexStatus.chunkCount / indexStatus.fileCount).toFixed(1)
      : '—';

  return (
    <div className="stack-lg">
      <div>
        <div className="breadcrumb">
          <Link href="/dashboard">Dashboard</Link>
          <ChevronRight size={14} />
          <span>
            {owner}/{repo}
          </span>
          <ChevronRight size={14} />
          <span className="mono" style={{ color: 'var(--text)' }}>
            {branch}
          </span>
        </div>

        <div className="page-header" style={{ marginBottom: 0 }}>
          <div>
            <h1 className="page-title">
              {owner}/{repo}{' '}
              <span className="sha-pill" style={{ fontSize: 15, verticalAlign: 'middle' }}>
                <GitBranch size={14} />
                {branch}
              </span>
            </h1>
            <p className="page-desc">
              RAG vector index health and push-triggered LangGraph analysis history
            </p>
          </div>

          <div className="row-wrap">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => void loadData()}
              disabled={loading}
            >
              <RefreshCw size={15} />
              Refresh
            </button>
            {mode === 'demo' ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleSimulatePush}
              >
                <Play size={15} />
                Simulate Push Analysis
              </button>
            ) : (
              <Link
                href={`/connect?workspace=${encodeURIComponent(`${owner}/${repo}`)}&branch=${encodeURIComponent(branch)}`}
                className="btn btn-primary"
              >
                Re-index Branch
              </Link>
            )}
          </div>
        </div>
      </div>

      {error ? (
        <div className="alert alert-bad">
          <ShieldAlert size={16} style={{ marginTop: 2, flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      ) : null}

      {/* RAG Index Health Card */}
      <section className="card stack-md">
        <div className="row-between">
          <div className="row-wrap">
            <Database size={18} color="#38bdf8" />
            <h2 className="card-title">RAG Index Health</h2>
          </div>
          {indexStatus ? (
            <Badge tone={getIndexStatusTone(indexStatus.status)}>
              {indexStatus.status}
            </Badge>
          ) : null}
        </div>

        {indexStatus?.status === 'missing' ? (
          <div className="row-between" style={{ flexWrap: 'wrap' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
              This branch is not indexed yet. Connect it to register a push webhook and build
              vector embeddings.
            </p>
            <Link
              href={`/connect?workspace=${encodeURIComponent(`${owner}/${repo}`)}&branch=${encodeURIComponent(branch)}`}
              className="btn btn-primary btn-sm"
            >
              Connect &amp; Index Branch
            </Link>
          </div>
        ) : (
          <div className="grid-4">
            <div>
              <div className="stat-label">Indexed Files</div>
              <div className="stat-value" style={{ fontSize: 22 }}>
                {indexStatus?.fileCount ?? 0}
              </div>
            </div>
            <div>
              <div className="stat-label">Vector Chunks</div>
              <div className="stat-value" style={{ fontSize: 22 }}>
                {indexStatus?.chunkCount ?? 0}
                <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 500 }}>
                  {' '}
                  ({chunkDensity}/file)
                </span>
              </div>
            </div>
            <div>
              <div className="stat-label">HEAD SHA</div>
              <div style={{ marginTop: 10 }}>
                <span className="sha-pill">{shortSha(indexStatus?.indexedSha)}</span>
              </div>
            </div>
            <div>
              <div className="stat-label">Webhook</div>
              <div className="row-wrap" style={{ marginTop: 10, fontSize: 13 }}>
                <Webhook size={14} color="#4ade80" />
                <span className="mono">
                  {indexStatus?.webhookId ? `#${indexStatus.webhookId}` : '—'}
                </span>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Runs History */}
      <section className="card stack-md">
        <div className="row-between">
          <div className="row-wrap">
            <Activity size={18} color="#a78bfa" />
            <h2 className="card-title">Push Analysis Runs ({runs.length})</h2>
          </div>
          <span style={{ fontSize: 12.5, color: 'var(--text-dim)' }}>
            Newest first
          </span>
        </div>

        {loading ? (
          <p style={{ color: 'var(--text-muted)' }}>Loading analysis runs...</p>
        ) : runs.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
            No push analysis runs recorded for <code className="mono">{branch}</code> yet.
          </p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Run ID</th>
                  <th>Before → After</th>
                  <th>Status</th>
                  <th>Composite</th>
                  <th>Domain Ratings (Q/S/P/B)</th>
                  <th>Findings</th>
                  <th>Gate</th>
                  <th>Created</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {runs.map((run) => {
                  const report = run.finalReport;
                  const composite = computeCompositeScore(report?.domainReports);
                  const gate = getQualityGate(report);
                  const sev = report?.counts?.severity ?? {
                    high: 0,
                    medium: 0,
                    low: 0,
                  };
                  const dr = report?.domainReports;

                  return (
                    <tr key={run._id}>
                      <td className="mono" style={{ fontSize: 12.5 }}>
                        {run._id.slice(-10)}
                      </td>
                      <td>
                        <span className="sha-pill">
                          {shortSha(run.beforeSha)}..{shortSha(run.afterSha)}
                        </span>
                      </td>
                      <td>
                        <Badge
                          tone={
                            run.status === 'completed'
                              ? 'good'
                              : run.status === 'running'
                                ? 'warn'
                                : 'bad'
                          }
                        >
                          {run.status}
                        </Badge>
                      </td>
                      <td>
                        <strong>{composite != null ? composite.toFixed(2) : '—'}</strong>
                      </td>
                      <td className="mono" style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                        {dr?.quality?.rating ?? '—'} / {dr?.security?.rating ?? '—'} /{' '}
                        {dr?.performance?.rating ?? '—'} / {dr?.bugDetection?.rating ?? '—'}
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
                          href={`/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/runs/${encodeURIComponent(run._id)}`}
                          className="btn btn-primary btn-sm"
                        >
                          Report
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

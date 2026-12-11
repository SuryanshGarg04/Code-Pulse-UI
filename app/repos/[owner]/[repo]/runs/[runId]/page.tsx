'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ChevronRight,
  Database,
  FileCode2,
  GitBranch,
  GitCommit,
  ShieldAlert,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { FindingsList } from '@/components/ui/FindingsList';
import { PipelineFlow } from '@/components/ui/PipelineFlow';
import { ScoreRing } from '@/components/ui/ScoreRing';
import { fetchRunDetail } from '@/lib/api';
import {
  computeCompositeScore,
  DOMAIN_META,
  formatRelativeTime,
  getQualityGate,
  getRatingLabel,
  shortSha,
} from '@/lib/metrics';
import type { DomainKey, PushAnalysisRun } from '@/lib/types';

const DOMAIN_ORDER: DomainKey[] = [
  'quality',
  'security',
  'performance',
  'bugDetection',
];

export default function RunDetailPage({
  params,
}: {
  params: { owner: string; repo: string; runId: string };
}) {
  const owner = decodeURIComponent(params.owner);
  const repo = decodeURIComponent(params.repo);
  const runId = decodeURIComponent(params.runId);

  const [run, setRun] = useState<PushAnalysisRun | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchRunDetail(owner, repo, runId)
      .then((res) => {
        if (!res) {
          setError('Analysis run not found.');
        } else {
          setRun(res);
        }
      })
      .catch((err) => {
        setError(
          err instanceof Error ? err.message : 'Failed to load run report.',
        );
      })
      .finally(() => setLoading(false));
  }, [owner, repo, runId]);

  if (loading) {
    return <div className="card">Loading analysis report...</div>;
  }

  if (error || !run) {
    return (
      <div className="stack-md">
        <div className="alert alert-bad">
          <ShieldAlert size={16} />
          <span>{error || 'Run not found'}</span>
        </div>
        <div>
          <Link href="/dashboard" className="btn btn-secondary btn-sm">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const report = run.finalReport;
  const composite = computeCompositeScore(report?.domainReports);
  const gate = getQualityGate(report);
  const allFindings = report?.allFindings ?? report?.findings ?? [];

  return (
    <div className="stack-lg">
      {/* Header & Breadcrumb */}
      <div>
        <div className="breadcrumb">
          <Link href="/dashboard">Dashboard</Link>
          <ChevronRight size={14} />
          <Link
            href={`/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/branches/${encodeURIComponent(run.branch)}/runs`}
          >
            {owner}/{repo} ({run.branch})
          </Link>
          <ChevronRight size={14} />
          <span className="mono" style={{ color: 'var(--text)' }}>
            {run._id}
          </span>
        </div>

        <div className="card" style={{ padding: 24 }}>
          <div className="row-between" style={{ flexWrap: 'wrap', gap: 20 }}>
            <div className="stack-sm" style={{ flex: '1 1 420px' }}>
              <div className="row-wrap">
                <Badge tone={gate.tone}>Quality Gate: {gate.status}</Badge>
                <span className="sha-pill">
                  <GitBranch size={12} />
                  {run.branch}
                </span>
                <span className="sha-pill">
                  <GitCommit size={12} />
                  {shortSha(run.beforeSha)}..{shortSha(run.afterSha)}
                </span>
              </div>

              <h1 className="page-title" style={{ fontSize: 22 }}>
                {owner}/{repo} — Push Analysis Report
              </h1>

              <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
                {report?.overallSummary || report?.summary || gate.reason} · Analyzed{' '}
                {formatRelativeTime(run.createdAt)}
              </p>
              <p style={{ fontSize: 13, color: 'var(--text-dim)' }}>{gate.reason}</p>
            </div>

            {composite != null ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 20,
                  padding: '12px 18px',
                  borderRadius: 12,
                  background: 'var(--bg-inset)',
                  border: '1px solid var(--border)',
                }}
              >
                <ScoreRing score={composite} max={5} size={90} label="Composite Score" />
                <div className="stack-sm" style={{ gap: 4 }}>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    Severity Histogram
                  </div>
                  <div className="row-wrap">
                    <Badge tone={report?.counts?.severity?.high ? 'bad' : 'neutral'}>
                      High: {report?.counts?.severity?.high ?? 0}
                    </Badge>
                    <Badge tone={report?.counts?.severity?.medium ? 'warn' : 'neutral'}>
                      Medium: {report?.counts?.severity?.medium ?? 0}
                    </Badge>
                    <Badge tone="info">
                      Low: {report?.counts?.severity?.low ?? 0}
                    </Badge>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>
                    RAG Context: {report?.relatedContextCount ?? 0} chunks
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {run.status === 'failed' && run.error ? (
        <div className="alert alert-bad">
          <ShieldAlert size={16} />
          <span>Run failed: {run.error}</span>
        </div>
      ) : null}

      {report ? <PipelineFlow report={report} /> : null}

      {/* Domain Reports */}
      {report?.domainReports ? (
        <section className="stack-md">
          <h2 className="card-title" style={{ fontSize: 18 }}>
            Domain Evaluations
          </h2>
          <div className="grid-2">
            {DOMAIN_ORDER.map((key) => {
              const dr = report.domainReports[key];
              const meta = DOMAIN_META[key];
              if (!dr) return null;
              const ratingInfo = getRatingLabel(dr.rating);

              return (
                <div key={key} className="card stack-sm">
                  <div className="row-between">
                    <div>
                      <div className="card-title">{meta.label}</div>
                      <div className="card-subtitle">
                        Weight {(meta.weight * 100).toFixed(0)}% · {meta.description}
                      </div>
                    </div>
                    <div className="row-wrap">
                      <Badge tone={ratingInfo.tone}>
                        {dr.rating}/5 · {ratingInfo.label}
                      </Badge>
                    </div>
                  </div>

                  <p style={{ fontSize: 13.5, color: 'var(--text)' }}>{dr.summary}</p>

                  {dr.weakAreas && dr.weakAreas.length > 0 ? (
                    <div
                      style={{
                        padding: '8px 10px',
                        borderRadius: 8,
                        background: 'var(--bg-inset)',
                        border: '1px solid var(--border)',
                        fontSize: 12.5,
                        color: 'var(--text-muted)',
                      }}
                    >
                      <strong style={{ color: '#fbbf24' }}>Weak areas:</strong>{' '}
                      {dr.weakAreas.join(' · ')}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* RAG Context Paths */}
      {report && (report.relatedContextPaths?.length > 0 || report.bugDetectionPromptAddendum) ? (
        <section className="card stack-md">
          <div className="row-between">
            <div className="row-wrap">
              <Database size={18} color="#38bdf8" />
              <h2 className="card-title">Retrieved RAG Context ({report.relatedContextCount} chunks)</h2>
            </div>
          </div>

          {report.relatedContextPaths.length > 0 ? (
            <div className="row-wrap">
              {report.relatedContextPaths.map((p) => (
                <span key={p} className="sha-pill" style={{ color: 'var(--text)' }}>
                  <FileCode2 size={12} color="#38bdf8" />
                  {p}
                </span>
              ))}
            </div>
          ) : null}

          {report.bugDetectionPromptAddendum ? (
            <div
              style={{
                padding: '10px 12px',
                borderRadius: 8,
                background: 'var(--bg-inset)',
                border: '1px solid var(--border)',
                fontSize: 13,
                color: 'var(--text-muted)',
              }}
            >
              <strong style={{ color: 'var(--text)' }}>Bug Detection Focus:</strong>{' '}
              {report.bugDetectionPromptAddendum}
            </div>
          ) : null}
        </section>
      ) : null}

      {/* Findings */}
      <section className="stack-md">
        <div className="row-between">
          <h2 className="card-title" style={{ fontSize: 18 }}>
            Actionable Findings ({allFindings.length})
          </h2>
          <span style={{ fontSize: 12.5, color: 'var(--text-dim)' }}>
            Deduplicated, severity-floored &amp; capped at 20
          </span>
        </div>

        <FindingsList findings={allFindings} />
      </section>
    </div>
  );
}

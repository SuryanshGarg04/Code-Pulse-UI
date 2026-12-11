'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  Database,
  Filter,
  GitMerge,
  Layers,
  ShieldAlert,
} from 'lucide-react';
import type { FinalReport } from '@/lib/types';
import { Badge } from './Badge';

type StageKey =
  | 'inputGuard'
  | 'retriever'
  | 'parallel'
  | 'joinNode'
  | 'bugDetection'
  | 'assembler';

export function PipelineFlow({ report }: { report: FinalReport }) {
  const [activeStage, setActiveStage] = useState<StageKey>('parallel');

  const q = report.domainReports?.quality;
  const s = report.domainReports?.security;
  const p = report.domainReports?.performance;
  const b = report.domainReports?.bugDetection;
  const totalFindings = report.allFindings?.length ?? report.findings?.length ?? 0;

  const stages: Array<{
    key: StageKey;
    step: string;
    title: string;
    sub: string;
    icon: typeof Filter;
  }> = [
    {
      key: 'inputGuard',
      step: '01',
      title: 'inputGuard',
      sub: 'Diff sanitization',
      icon: Filter,
    },
    {
      key: 'retriever',
      step: '02',
      title: 'retriever',
      sub: `${report.relatedContextCount} RAG chunks`,
      icon: Database,
    },
    {
      key: 'parallel',
      step: '03',
      title: 'domainReview',
      sub: `Q:${q?.rating ?? '—'} S:${s?.rating ?? '—'} P:${p?.rating ?? '—'}`,
      icon: Cpu,
    },
    {
      key: 'joinNode',
      step: '04',
      title: 'joinNode',
      sub: 'Weak-area merge',
      icon: GitMerge,
    },
    {
      key: 'bugDetection',
      step: '05',
      title: 'bugDetection',
      sub: `Rating ${b?.rating ?? '—'}/5`,
      icon: ShieldAlert,
    },
    {
      key: 'assembler',
      step: '06',
      title: 'assembler',
      sub: `${totalFindings} findings`,
      icon: Layers,
    },
  ];

  return (
    <div className="card stack-md">
      <div className="row-between" style={{ flexWrap: 'wrap' }}>
        <div>
          <div className="card-title">Review Pipeline Stages</div>
          <div className="card-subtitle">
            Click any stage to inspect its inputs, RAG context, and outputs
          </div>
        </div>
        <Badge tone="good">
          <CheckCircle2 size={12} />
          6 / 6 Stages Completed
        </Badge>
      </div>

      {/* Stage Stepper */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: 8,
        }}
      >
        {stages.map((st) => {
          const Icon = st.icon;
          const isActive = activeStage === st.key;
          return (
            <button
              key={st.key}
              type="button"
              onClick={() => setActiveStage(st.key)}
              style={{
                textAlign: 'left',
                padding: '10px 12px',
                borderRadius: 8,
                cursor: 'pointer',
                background: isActive ? 'rgba(56, 189, 248, 0.1)' : 'var(--bg-inset)',
                border: isActive
                  ? '1px solid var(--accent)'
                  : '1px solid var(--border)',
                color: 'var(--text)',
                transition: 'border-color 0.15s, background 0.15s',
              }}
            >
              <div className="row-between" style={{ marginBottom: 4 }}>
                <span className="mono" style={{ fontSize: 11, color: 'var(--text-dim)' }}>
                  STAGE {st.step}
                </span>
                <Icon size={14} color={isActive ? '#38bdf8' : '#64748b'} />
              </div>
              <div className="mono" style={{ fontSize: 13, fontWeight: 600 }}>
                {st.title}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                {st.sub}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Stage Inspector */}
      <div
        style={{
          padding: '12px 14px',
          borderRadius: 8,
          background: 'var(--bg-inset)',
          border: '1px solid var(--border)',
          fontSize: 13,
        }}
      >
        {activeStage === 'inputGuard' && (
          <div className="stack-sm" style={{ gap: 4 }}>
            <strong>Stage 01 · inputGuard</strong>
            <span style={{ color: 'var(--text-muted)' }}>
              Filtered push diff <code className="mono">{report.beforeSha.slice(0, 7)}..{report.afterSha.slice(0, 7)}</code>{' '}
              on <code className="mono">{report.branch}</code>, dropping empty patches or binary blobs before LLM invocation.
            </span>
          </div>
        )}

        {activeStage === 'retriever' && (
          <div className="stack-sm" style={{ gap: 6 }}>
            <strong>Stage 02 · retriever (Vector RAG)</strong>
            <span style={{ color: 'var(--text-muted)' }}>
              Retrieved <strong>{report.relatedContextCount}</strong> non-diff context chunks across{' '}
              <strong>{report.relatedContextPaths.length}</strong> related repository files.
            </span>
          </div>
        )}

        {activeStage === 'parallel' && (
          <div className="stack-sm" style={{ gap: 6 }}>
            <strong>Stage 03 · Parallel Domain Reviewers</strong>
            <div className="row-wrap">
              <Badge tone="info">Quality: {q?.rating ?? '—'}/5 ({report.counts?.domain?.quality ?? 0} raw)</Badge>
              <Badge tone="purple">Security: {s?.rating ?? '—'}/5 ({report.counts?.domain?.security ?? 0} raw)</Badge>
              <Badge tone="good">Performance: {p?.rating ?? '—'}/5 ({report.counts?.domain?.performance ?? 0} raw)</Badge>
            </div>
          </div>
        )}

        {activeStage === 'joinNode' && (
          <div className="stack-sm" style={{ gap: 4 }}>
            <strong>Stage 04 · joinNode (Weak-Area Synthesis)</strong>
            <span style={{ color: 'var(--text-muted)' }}>
              {report.bugDetectionPromptAddendum ||
                'Merged weak areas from Quality, Security, and Performance into targeted bug-detection guidance.'}
            </span>
          </div>
        )}

        {activeStage === 'bugDetection' && (
          <div className="stack-sm" style={{ gap: 4 }}>
            <strong>Stage 05 · bugDetection</strong>
            <span style={{ color: 'var(--text-muted)' }}>
              Rating: <strong>{b?.rating ?? '—'}/5</strong> — {b?.summary ?? 'No summary recorded.'}
            </span>
          </div>
        )}

        {activeStage === 'assembler' && (
          <div className="stack-sm" style={{ gap: 4 }}>
            <strong>Stage 06 · assembler</strong>
            <span style={{ color: 'var(--text-muted)' }}>
              Deduplicated findings by file + normalized issue tokens, applied severity floors, sorted high-to-low, and capped at 20 ({totalFindings} final).
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

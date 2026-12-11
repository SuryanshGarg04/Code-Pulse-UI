import { ArrowRight } from 'lucide-react';
import type { FinalReport } from '@/lib/types';

export function PipelineFlow({ report }: { report: FinalReport }) {
  const q = report.domainReports?.quality?.rating;
  const s = report.domainReports?.security?.rating;
  const p = report.domainReports?.performance?.rating;
  const b = report.domainReports?.bugDetection?.rating;
  const totalFindings = report.allFindings?.length ?? report.findings?.length ?? 0;

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <div className="card-title">LangGraph Multi-Agent Pipeline</div>
          <div className="card-subtitle">
            inputGuard → retriever → [quality | security | performance] → joinNode → bugDetection → assembler
          </div>
        </div>
      </div>

      <div className="pipeline-track">
        <div className="pipeline-node">
          <div className="pipeline-node-title">inputGuard</div>
          <div className="pipeline-node-sub">Filter empty patches</div>
        </div>
        <ArrowRight size={16} color="#64748b" style={{ flexShrink: 0 }} />

        <div className="pipeline-node" style={{ borderColor: 'rgba(56, 189, 248, 0.45)' }}>
          <div className="pipeline-node-title">retriever (RAG)</div>
          <div className="pipeline-node-sub">
            {report.relatedContextCount} chunks retrieved
          </div>
        </div>
        <ArrowRight size={16} color="#64748b" style={{ flexShrink: 0 }} />

        <div className="pipeline-parallel">
          <div className="pipeline-node" style={{ padding: '7px 12px' }}>
            <div className="pipeline-node-title">qualityReview</div>
            <div className="pipeline-node-sub">Rating: {q ?? '—'}/5</div>
          </div>
          <div className="pipeline-node" style={{ padding: '7px 12px' }}>
            <div className="pipeline-node-title">securityReview</div>
            <div className="pipeline-node-sub">Rating: {s ?? '—'}/5</div>
          </div>
          <div className="pipeline-node" style={{ padding: '7px 12px' }}>
            <div className="pipeline-node-title">performanceReview</div>
            <div className="pipeline-node-sub">Rating: {p ?? '—'}/5</div>
          </div>
        </div>
        <ArrowRight size={16} color="#64748b" style={{ flexShrink: 0 }} />

        <div className="pipeline-node">
          <div className="pipeline-node-title">joinNode</div>
          <div className="pipeline-node-sub">Shape weak areas</div>
        </div>
        <ArrowRight size={16} color="#64748b" style={{ flexShrink: 0 }} />

        <div className="pipeline-node">
          <div className="pipeline-node-title">bugDetection</div>
          <div className="pipeline-node-sub">Rating: {b ?? '—'}/5</div>
        </div>
        <ArrowRight size={16} color="#64748b" style={{ flexShrink: 0 }} />

        <div className="pipeline-node" style={{ borderColor: 'rgba(34, 197, 94, 0.45)' }}>
          <div className="pipeline-node-title">assembler</div>
          <div className="pipeline-node-sub">{totalFindings} capped findings</div>
        </div>
      </div>
    </div>
  );
}

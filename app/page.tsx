import Link from 'next/link';
import {
  ArrowRight,
  Cpu,
  Database,
  GitBranch,
  Layers,
  ShieldCheck,
  Webhook,
  Zap,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';

export default function HomePage() {
  return (
    <div className="stack-lg">
      {/* Hero */}
      <section
        className="card"
        style={{
          padding: '40px 32px',
          background:
            'linear-gradient(135deg, rgba(14, 165, 233, 0.12), rgba(99, 102, 241, 0.08) 55%, rgba(18, 26, 40, 0.95))',
          borderColor: 'var(--border-strong)',
        }}
      >
        <div className="stack-md" style={{ maxWidth: 780 }}>
          <div className="row-wrap">
            <Badge tone="info">LangGraph Multi-Agent Pipeline</Badge>
            <Badge tone="purple">RAG-Powered GitHub Push Review</Badge>
          </div>

          <h1
            style={{
              fontSize: 'clamp(28px, 4vw, 42px)',
              fontWeight: 800,
              letterSpacing: '-0.03em',
              lineHeight: 1.15,
            }}
          >
            Context-aware AI code analysis on every push to your branch.
          </h1>

          <p style={{ fontSize: 16, color: 'var(--text-muted)', maxWidth: 660 }}>
            Connect a GitHub repository branch once. CodePulse registers an HMAC-verified
            push webhook, indexes your codebase into Gemini vector embeddings, and runs
            parallel Quality, Security, Performance, and Bug Detection agents on every commit.
          </p>

          <div className="row-wrap" style={{ paddingTop: 6 }}>
            <Link href="/dashboard" className="btn btn-primary">
              Open Dashboard
              <ArrowRight size={16} />
            </Link>
            <Link href="/connect" className="btn btn-secondary">
              <GitBranch size={16} />
              Connect a Branch
            </Link>
            <Link
              href="/repos/suryansh-dev/Code-Pulse-V1/runs/run_8f3a91c201"
              className="btn btn-ghost"
            >
              View Sample Analysis Report
            </Link>
          </div>
        </div>
      </section>

      {/* 3-Step Workflow */}
      <section className="grid-3">
        <div className="card stack-sm">
          <div className="row-between">
            <span className="badge badge-info">01 · Connect</span>
            <Webhook size={18} color="#38bdf8" />
          </div>
          <h2 className="card-title">Webhook-First Onboarding</h2>
          <p style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>
            Registers a GitHub <code className="mono">push</code> webhook before indexing
            so only repositories with verified admin hooks enter the RAG pipeline.
          </p>
        </div>

        <div className="card stack-sm">
          <div className="row-between">
            <span className="badge badge-purple">02 · Index &amp; Retrieve</span>
            <Database size={18} color="#a78bfa" />
          </div>
          <h2 className="card-title">Incremental Vector RAG</h2>
          <p style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>
            Chunks AST symbols and embeds them with <code className="mono">gemini-embedding-001</code>.
            Every push incrementally updates changed files and retrieves related context.
          </p>
        </div>

        <div className="card stack-sm">
          <div className="row-between">
            <span className="badge badge-good">03 · Multi-Agent Review</span>
            <Cpu size={18} color="#4ade80" />
          </div>
          <h2 className="card-title">Deduplicated Quality Signals</h2>
          <p style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>
            Parallel domain reviewers feed weak areas into Bug Detection, followed by
            severity-flooring and deduplication capped at the top 20 actionable findings.
          </p>
        </div>
      </section>

      {/* Architecture & Composite Formula */}
      <section className="grid-2">
        <div className="card stack-md">
          <div className="row-between">
            <div>
              <h3 className="card-title">Pipeline Stages</h3>
              <p className="card-subtitle">Executed asynchronously on every branch push</p>
            </div>
            <Layers size={18} color="#38bdf8" />
          </div>

          <div className="stack-sm">
            {[
              ['inputGuard', 'Drops empty diffs without patches or file content'],
              ['retriever', 'Fetches imports, sibling modules, tests & semantic chunks'],
              ['quality | security | performance', '3 parallel Gemini domain reviewers (1–5 rating)'],
              ['joinNode → bugDetection', 'Shapes weak areas into targeted bug-hunting prompts'],
              ['assembler', 'Applies severity floors, deduplicates, sorts & caps at 20'],
            ].map(([name, desc]) => (
              <div
                key={name}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 12,
                  padding: '9px 12px',
                  borderRadius: 8,
                  background: 'var(--bg-inset)',
                  border: '1px solid var(--border)',
                  fontSize: 13,
                }}
              >
                <span className="mono" style={{ color: 'var(--accent)', fontWeight: 600 }}>
                  {name}
                </span>
                <span style={{ color: 'var(--text-muted)', textAlign: 'right' }}>{desc}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card stack-md">
          <div className="row-between">
            <div>
              <h3 className="card-title">Quality Gate &amp; Composite Score</h3>
              <p className="card-subtitle">Weighted rollup across the four review domains</p>
            </div>
            <ShieldCheck size={18} color="#4ade80" />
          </div>

          <div
            style={{
              padding: '16px 18px',
              borderRadius: 10,
              background: 'var(--bg-inset)',
              border: '1px solid var(--border-strong)',
              fontFamily: 'var(--font-mono), monospace',
              fontSize: 14,
              color: '#e2e8f0',
            }}
          >
            Composite = 0.30·Quality + 0.30·Security + 0.20·Perf + 0.20·Bugs
          </div>

          <div className="grid-2" style={{ gap: 10 }}>
            <div style={{ padding: 12, borderRadius: 8, background: 'var(--bg-inset)', border: '1px solid var(--border)' }}>
              <div className="row-wrap" style={{ marginBottom: 4 }}>
                <Zap size={14} color="#f59e0b" />
                <strong style={{ fontSize: 13 }}>Severity Floors</strong>
              </div>
              <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                SQL injection, open redirects, missing auth, and hardcoded secrets are automatically
                floored to <strong style={{ color: '#f87171' }}>high</strong>.
              </p>
            </div>
            <div style={{ padding: 12, borderRadius: 8, background: 'var(--bg-inset)', border: '1px solid var(--border)' }}>
              <div className="row-wrap" style={{ marginBottom: 4 }}>
                <ShieldCheck size={14} color="#22c55e" />
                <strong style={{ fontSize: 13 }}>Backend Compatible</strong>
              </div>
              <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                Includes Demo Mode out of the box and proxies directly to <code className="mono">Code-Pulse-V1</code>{' '}
                when your NestJS server is running.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

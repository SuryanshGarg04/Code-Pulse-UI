'use client';

import { useMemo, useState } from 'react';
import { FileCode2, Search, Sparkles } from 'lucide-react';
import type { Finding, FindingSeverity } from '@/lib/types';
import { Badge } from './Badge';

export function FindingsList({ findings }: { findings: Finding[] }) {
  const [severityFilter, setSeverityFilter] = useState<'all' | FindingSeverity>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return findings.filter((item) => {
      if (severityFilter !== 'all' && item.severity !== severityFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.file.toLowerCase().includes(q) ||
        item.issue.toLowerCase().includes(q) ||
        (item.suggestion ?? '').toLowerCase().includes(q)
      );
    });
  }, [findings, severityFilter, query]);

  const counts = useMemo(
    () =>
      findings.reduce(
        (acc, f) => {
          acc[f.severity] += 1;
          return acc;
        },
        { high: 0, medium: 0, low: 0 },
      ),
    [findings],
  );

  return (
    <div className="stack-md">
      <div className="row-between" style={{ flexWrap: 'wrap' }}>
        <div className="row-wrap">
          {(
            [
              { key: 'all', label: `All (${findings.length})` },
              { key: 'high', label: `High (${counts.high})` },
              { key: 'medium', label: `Medium (${counts.medium})` },
              { key: 'low', label: `Low (${counts.low})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={`btn btn-sm ${
                severityFilter === tab.key ? 'btn-primary' : 'btn-secondary'
              }`}
              onClick={() => setSeverityFilter(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div style={{ position: 'relative', minWidth: 240, flex: '0 1 300px' }}>
          <Search
            size={15}
            style={{
              position: 'absolute',
              left: 11,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-dim)',
            }}
          />
          <input
            className="input"
            style={{ paddingLeft: 34 }}
            placeholder="Filter by file or issue..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          No findings match the current filter.
        </div>
      ) : (
        <div className="stack-sm">
          {filtered.map((finding, index) => {
            const tone =
              finding.severity === 'high'
                ? 'bad'
                : finding.severity === 'medium'
                  ? 'warn'
                  : 'info';

            return (
              <div
                key={`${finding.file}-${index}`}
                className="card"
                style={{ padding: 16 }}
              >
                <div className="row-between" style={{ marginBottom: 8, flexWrap: 'wrap' }}>
                  <div className="row-wrap">
                    <Badge tone={tone}>{finding.severity.toUpperCase()}</Badge>
                    <span
                      className="mono"
                      style={{
                        fontSize: 13,
                        color: 'var(--accent)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <FileCode2 size={14} />
                      {finding.file}
                    </span>
                  </div>
                </div>
                <p style={{ fontSize: 14, color: 'var(--text)', marginBottom: finding.suggestion ? 10 : 0 }}>
                  {finding.issue}
                </p>
                {finding.suggestion ? (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 8,
                      padding: '9px 12px',
                      borderRadius: 8,
                      background: 'var(--bg-inset)',
                      border: '1px solid var(--border)',
                      fontSize: 13,
                      color: 'var(--text-muted)',
                    }}
                  >
                    <Sparkles size={14} style={{ color: '#38bdf8', marginTop: 3, flexShrink: 0 }} />
                    <span>{finding.suggestion}</span>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

import type { DomainKey, DomainReport, FinalReport, RepoIndexStatusValue } from './types';

export const DOMAIN_META: Record<
  DomainKey,
  { label: string; weight: number; description: string }
> = {
  quality: {
    label: 'Code Quality',
    weight: 0.3,
    description: 'Maintainability, naming clarity, and API consistency',
  },
  security: {
    label: 'Security',
    weight: 0.3,
    description: 'Authn/z boundaries, injection surfaces, and secret hygiene',
  },
  performance: {
    label: 'Performance',
    weight: 0.2,
    description: 'Query patterns, hot-path complexity, and allocation load',
  },
  bugDetection: {
    label: 'Bug Detection',
    weight: 0.2,
    description: 'Edge cases, null safety, and weak-area verification',
  },
};

export function computeCompositeScore(
  domainReports?: Partial<Record<DomainKey, DomainReport>>,
): number | null {
  if (!domainReports) return null;

  const q = domainReports.quality?.rating;
  const s = domainReports.security?.rating;
  const p = domainReports.performance?.rating;
  const b = domainReports.bugDetection?.rating;

  if (q == null || s == null || p == null || b == null) {
    const present: Array<{ r: number; w: number }> = [
      q != null ? { r: q as number, w: 0.3 } : null,
      s != null ? { r: s as number, w: 0.3 } : null,
      p != null ? { r: p as number, w: 0.2 } : null,
      b != null ? { r: b as number, w: 0.2 } : null,
    ].filter((item): item is { r: number; w: number } => item !== null);

    if (present.length === 0) return null;
    const totalWeight = present.reduce((sum, item) => sum + item.w, 0);
    const weighted = present.reduce((sum, item) => sum + item.r * item.w, 0);
    return Number((weighted / totalWeight).toFixed(2));
  }

  return Number((0.3 * q + 0.3 * s + 0.2 * p + 0.2 * b).toFixed(2));
}

export function getRatingLabel(rating: number): {
  label: string;
  tone: 'good' | 'warn' | 'bad';
} {
  if (rating >= 4.5) return { label: 'Excellent', tone: 'good' };
  if (rating >= 3.5) return { label: 'Good', tone: 'good' };
  if (rating >= 2.5) return { label: 'Acceptable', tone: 'warn' };
  if (rating >= 1.5) return { label: 'Weak', tone: 'bad' };
  return { label: 'Poor', tone: 'bad' };
}

export function getQualityGate(report?: FinalReport): {
  status: 'Passed' | 'Review' | 'Blocked';
  tone: 'good' | 'warn' | 'bad';
  reason: string;
} {
  if (!report) {
    return { status: 'Review', tone: 'warn', reason: 'Pending report' };
  }
  const high = report.counts?.severity?.high ?? 0;
  const medium = report.counts?.severity?.medium ?? 0;
  const composite = computeCompositeScore(report.domainReports) ?? 0;

  if (high > 0 || composite < 2.2) {
    return {
      status: 'Blocked',
      tone: 'bad',
      reason:
        high > 0
          ? `${high} high-severity finding${high > 1 ? 's' : ''} detected`
          : `Composite score ${composite.toFixed(2)} below 2.20 threshold`,
    };
  }
  if (medium > 2 || composite < 3.5) {
    return {
      status: 'Review',
      tone: 'warn',
      reason: `${medium} medium finding${medium !== 1 ? 's' : ''} warrant attention`,
    };
  }
  return {
    status: 'Passed',
    tone: 'good',
    reason: 'All domain quality thresholds satisfied',
  };
}

export function getIndexStatusTone(
  status: RepoIndexStatusValue,
): 'good' | 'warn' | 'bad' | 'neutral' {
  switch (status) {
    case 'ready':
      return 'good';
    case 'partial':
    case 'indexing':
    case 'pending':
      return 'warn';
    case 'failed':
      return 'bad';
    default:
      return 'neutral';
  }
}

export function shortSha(sha?: string): string {
  if (!sha) return '—';
  return sha.slice(0, 7);
}

export function formatRelativeTime(iso?: string): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

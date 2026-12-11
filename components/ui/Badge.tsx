import type { ReactNode } from 'react';

type BadgeTone = 'good' | 'warn' | 'bad' | 'info' | 'purple' | 'neutral';

export function Badge({
  tone = 'neutral',
  children,
}: {
  tone?: BadgeTone;
  children: ReactNode;
}) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

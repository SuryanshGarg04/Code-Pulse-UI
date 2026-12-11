export function ScoreRing({
  score,
  max = 5,
  size = 84,
  label,
}: {
  score: number;
  max?: number;
  size?: number;
  label?: string;
}) {
  const ratio = Math.max(0, Math.min(1, score / max));
  const stroke = 7;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - ratio);

  const color =
    score >= 3.8 ? '#22c55e' : score >= 2.6 ? '#f59e0b' : '#ef4444';

  return (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 6,
      }}
    >
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#1e293b"
            strokeWidth={stroke}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
          />
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'grid',
            placeItems: 'center',
            fontWeight: 700,
            fontSize: size >= 80 ? 18 : 14,
          }}
        >
          {score.toFixed(max === 5 && !Number.isInteger(score) ? 2 : 0)}
        </div>
      </div>
      {label ? (
        <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>
          {label}
        </span>
      ) : null}
    </div>
  );
}

interface MetricCardProps {
  label: string
  value: string | number
  sub?: string
  accent?: boolean
}

export function MetricCard({ label, value, sub, accent }: MetricCardProps) {
  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border-subtle)',
      borderRadius: '8px',
      padding: '20px 24px',
      flex: 1,
      minWidth: 0,
    }}>
      <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '0 0 8px', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 500 }}>
        {label}
      </p>
      <p style={{
        fontSize: '28px',
        fontWeight: 600,
        margin: 0,
        color: accent ? 'var(--accent)' : 'var(--text)',
        letterSpacing: '-0.03em',
        lineHeight: 1,
        fontFamily: 'var(--font-body)',
      }}>
        {typeof value === 'number' ? value.toLocaleString() : value}
      </p>
      {sub && <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '6px 0 0' }}>{sub}</p>}
    </div>
  )
}

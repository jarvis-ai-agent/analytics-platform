const RANGES = [
  { label: 'Today', value: '1d' },
  { label: '7 days', value: '7d' },
  { label: '30 days', value: '30d' },
  { label: '6 months', value: '6mo' },
  { label: '12 months', value: '12mo' },
]

interface Props {
  value: string
  onChange: (v: string) => void
}

export function DateRangePicker({ value, onChange }: Props) {
  return (
    <div style={{ display: 'flex', gap: '2px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '6px', padding: '3px' }}>
      {RANGES.map(r => (
        <button key={r.value} onClick={() => onChange(r.value)} style={{
          padding: '5px 12px', borderRadius: '4px', border: 'none', cursor: 'pointer',
          fontSize: '12px', fontFamily: 'var(--font-body)', fontWeight: 500,
          background: value === r.value ? 'var(--surface-3)' : 'transparent',
          color: value === r.value ? 'var(--text)' : 'var(--text-muted)',
          transition: 'all 0.15s ease',
        }}>
          {r.label}
        </button>
      ))}
    </div>
  )
}

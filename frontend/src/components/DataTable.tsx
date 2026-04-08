interface Column<T> {
  key: keyof T
  label: string
  align?: 'left' | 'right'
  render?: (val: T[keyof T], row: T) => React.ReactNode
}

interface Props<T> {
  data: T[]
  columns: Column<T>[]
  maxRows?: number
  emptyMessage?: string
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function DataTable<T extends Record<string, any>>({ data, columns, maxRows = 10, emptyMessage = 'No data' }: Props<T>) {
  const rows = data.slice(0, maxRows)
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
        <thead>
          <tr>
            {columns.map(col => (
              <th key={String(col.key)} style={{
                padding: '8px 12px',
                textAlign: col.align || 'left',
                color: 'var(--text-muted)',
                fontWeight: 500,
                fontSize: '11px',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                borderBottom: '1px solid var(--border-subtle)',
              }}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td colSpan={columns.length} style={{ padding: '24px 12px', textAlign: 'center', color: 'var(--text-dim)', fontSize: '13px' }}>{emptyMessage}</td></tr>
          ) : rows.map((row, i) => (
            <tr key={i} style={{ borderBottom: '1px solid var(--border-subtle)' }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface-2)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
              {columns.map(col => (
                <td key={String(col.key)} style={{ padding: '10px 12px', textAlign: col.align || 'left', color: 'var(--text)' }}>
                  {col.render ? col.render(row[col.key], row) : String(row[col.key] ?? '—')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

interface DataPoint {
  date: string
  visitors: number
  pageviews: number
}

interface Props {
  data: DataPoint[]
  loading?: boolean
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { value: number; name: string }[]; label?: string }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'var(--surface-2)',
      border: '1px solid var(--border)',
      borderRadius: '6px',
      padding: '10px 14px',
      fontSize: '13px',
    }}>
      <p style={{ margin: '0 0 6px', color: 'var(--text-muted)', fontSize: '11px' }}>{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ margin: '2px 0', color: 'var(--text)' }}>
          <span style={{ color: p.name === 'visitors' ? 'var(--accent)' : 'oklch(0.6 0.12 240)' }}>●</span>
          {' '}{p.name}: <strong>{p.value.toLocaleString()}</strong>
        </p>
      ))}
    </div>
  )
}

export function TimeseriesChart({ data, loading }: Props) {
  if (loading) {
    return (
      <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Loading chart…</p>
      </div>
    )
  }

  if (!data.length) {
    return (
      <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: 'var(--text-dim)', fontSize: '13px' }}>No data for this period</p>
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="gVisitors" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.25}/>
            <stop offset="95%" stopColor="var(--accent)" stopOpacity={0}/>
          </linearGradient>
          <linearGradient id="gPageviews" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="oklch(0.6 0.12 240)" stopOpacity={0.2}/>
            <stop offset="95%" stopColor="oklch(0.6 0.12 240)" stopOpacity={0}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false}/>
        <XAxis dataKey="date" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={d => d.slice(5)}/>
        <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false}/>
        <Tooltip content={<CustomTooltip />}/>
        <Area type="monotone" dataKey="pageviews" stroke="oklch(0.6 0.12 240)" strokeWidth={1.5} fill="url(#gPageviews)"/>
        <Area type="monotone" dataKey="visitors" stroke="var(--accent)" strokeWidth={2} fill="url(#gVisitors)"/>
      </AreaChart>
    </ResponsiveContainer>
  )
}

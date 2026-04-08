import { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Settings, Circle } from 'lucide-react'
import { api } from '../lib/api'
import { MetricCard } from '../components/MetricCard'
import { TimeseriesChart } from '../components/TimeseriesChart'
import { DataTable } from '../components/DataTable'
import { DateRangePicker } from '../components/DateRangePicker'
import { Spinner } from '../components/Spinner'
// recharts used in TimeseriesChart sub-component

type Tab = 'overview' | 'pages' | 'sources' | 'locations' | 'devices' | 'events'

interface Overview { visitors: number; pageviews: number; sessions: number; bounce_rate: number; views_per_visit: number }
interface TimePoint { date: string; visitors: number; pageviews: number }
interface PageRow { pathname: string; visitors: number; pageviews: number }
interface SourceRow { source: string; visitors: number }
interface UtmRow { source: string; medium: string; campaign: string; visitors: number }
interface LocationRow { country: string; visitors: number }
interface CityRow { city: string; visitors: number }
interface DeviceItem { name: string; visitors: number }
interface EventRow { event: string; occurrences: number; visitors: number }

function BarWidget({ data, label }: { data: DeviceItem[]; label: string }) {
  const max = Math.max(...data.map(d => d.visitors), 1)
  return (
    <div style={{ flex: 1 }}>
      <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '0 0 12px', letterSpacing: '0.06em', textTransform: 'uppercase', fontWeight: 500 }}>{label}</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {data.slice(0, 6).map(d => (
          <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '12px', color: 'var(--text)', width: '90px', flexShrink: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.name || 'Unknown'}</span>
            <div style={{ flex: 1, height: '6px', background: 'var(--surface-3)', borderRadius: '3px', overflow: 'hidden' }}>
              <div style={{ width: `${(d.visitors / max) * 100}%`, height: '100%', background: 'var(--accent)', borderRadius: '3px', transition: 'width 0.4s ease' }}/>
            </div>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)', width: '30px', textAlign: 'right', flexShrink: 0 }}>{d.visitors}</span>
          </div>
        ))}
        {data.length === 0 && <p style={{ fontSize: '12px', color: 'var(--text-dim)', margin: 0 }}>No data</p>}
      </div>
    </div>
  )
}

export function DashboardPage() {
  const { domain } = useParams<{ domain: string }>()
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('overview')
  const [dateRange, setDateRange] = useState('7d')
  const [live, setLive] = useState(0)

  const [overview, setOverview] = useState<Overview | null>(null)
  const [timeseries, setTimeseries] = useState<TimePoint[]>([])
  const [pages, setPages] = useState<PageRow[]>([])
  const [sources, setSources] = useState<{ sources: SourceRow[]; utms: UtmRow[] }>({ sources: [], utms: [] })
  const [locations, setLocations] = useState<{ countries: LocationRow[]; cities: CityRow[] }>({ countries: [], cities: [] })
  const [devices, setDevices] = useState<{ device_types: DeviceItem[]; browsers: DeviceItem[]; os: DeviceItem[] }>({ device_types: [], browsers: [], os: [] })
  const [events, setEvents] = useState<EventRow[]>([])
  const [loadingOverview, setLoadingOverview] = useState(true)
  const [loadingTab, setLoadingTab] = useState(false)

  const opts = { date_range: dateRange }

  const loadOverview = useCallback(async () => {
    if (!domain) return
    setLoadingOverview(true)
    try {
      const [ov, ts] = await Promise.all([
        api.query(domain, 'overview', opts) as Promise<Overview>,
        api.query(domain, 'timeseries', opts) as Promise<TimePoint[]>,
      ])
      setOverview(ov)
      setTimeseries(ts)
    } catch { setOverview({ visitors: 0, pageviews: 0, sessions: 0, bounce_rate: 0, views_per_visit: 0 }) }
    setLoadingOverview(false)
  }, [domain, dateRange])

  const loadTab = useCallback(async () => {
    if (!domain) return
    setLoadingTab(true)
    try {
      if (tab === 'pages') setPages(await api.query(domain, 'pages', opts) as PageRow[])
      if (tab === 'sources') setSources(await api.query(domain, 'sources', opts) as typeof sources)
      if (tab === 'locations') setLocations(await api.query(domain, 'locations', opts) as typeof locations)
      if (tab === 'devices') setDevices(await api.query(domain, 'devices', opts) as typeof devices)
      if (tab === 'events') setEvents(await api.query(domain, 'events', opts) as EventRow[])
    } catch { /* silent */ }
    setLoadingTab(false)
  }, [domain, tab, dateRange])

  const loadLive = useCallback(async () => {
    if (!domain) return
    try { const r = await api.query(domain, 'realtime') as { live: number }; setLive(r.live) } catch { /* */ }
  }, [domain])

  useEffect(() => { loadOverview() }, [loadOverview])
  useEffect(() => { if (tab !== 'overview') loadTab() }, [loadTab])
  useEffect(() => { loadLive(); const id = setInterval(loadLive, 10000); return () => clearInterval(id) }, [loadLive])

  const tabs: { id: Tab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'pages', label: 'Pages' },
    { id: 'sources', label: 'Sources' },
    { id: 'locations', label: 'Locations' },
    { id: 'devices', label: 'Devices' },
    { id: 'events', label: 'Events' },
  ]

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '32px 24px' }}>
      {/* Top nav */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button onClick={() => navigate('/')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}>
            <ArrowLeft size={16}/>
          </button>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h1 style={{ margin: 0, fontSize: '18px', fontWeight: 600, letterSpacing: '-0.02em' }}>{domain}</h1>
              {live > 0 && (
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: 'var(--accent)', background: 'var(--accent-dim)', padding: '2px 8px', borderRadius: '100px' }}>
                  <Circle size={6} fill="currentColor"/> {live} live
                </span>
              )}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <DateRangePicker value={dateRange} onChange={v => { setDateRange(v) }}/>
          <Link to={`/sites/${domain}/setup`} style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            padding: '7px 12px', background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: '6px', color: 'var(--text-muted)', textDecoration: 'none', fontSize: '13px',
          }}>
            <Settings size={13}/> Setup
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '2px', borderBottom: '1px solid var(--border-subtle)', marginBottom: '28px' }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            padding: '8px 16px', background: 'none', border: 'none', cursor: 'pointer',
            fontSize: '14px', fontFamily: 'var(--font-body)', fontWeight: tab === t.id ? 500 : 400,
            color: tab === t.id ? 'var(--text)' : 'var(--text-muted)',
            borderBottom: tab === t.id ? '2px solid var(--accent)' : '2px solid transparent',
            transition: 'color 0.15s',
          }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Overview tab */}
      {tab === 'overview' && (
        loadingOverview ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}><Spinner size={24}/></div>
        ) : (
          <div>
            <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
              <MetricCard label="Visitors" value={overview?.visitors ?? 0}/>
              <MetricCard label="Pageviews" value={overview?.pageviews ?? 0}/>
              <MetricCard label="Sessions" value={overview?.sessions ?? 0}/>
              <MetricCard label="Bounce Rate" value={`${overview?.bounce_rate ?? 0}%`}/>
              <MetricCard label="Views / Visit" value={overview?.views_per_visit ?? 0}/>
            </div>

            <div style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)', borderRadius: '8px', padding: '20px 20px 8px', marginBottom: '24px' }}>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '0 0 16px', letterSpacing: '0.06em', textTransform: 'uppercase', fontWeight: 500 }}>Traffic over time</p>
              <TimeseriesChart data={timeseries} loading={false}/>
            </div>

            <div style={{ display: 'flex', gap: '16px' }}>
              <div style={{ flex: 1, background: 'var(--surface)', border: '1px solid var(--border-subtle)', borderRadius: '8px', padding: '20px' }}>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '0 0 14px', letterSpacing: '0.06em', textTransform: 'uppercase', fontWeight: 500 }}>Top pages</p>
                <QuickPages domain={domain!} opts={opts}/>
              </div>
              <div style={{ flex: 1, background: 'var(--surface)', border: '1px solid var(--border-subtle)', borderRadius: '8px', padding: '20px' }}>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '0 0 14px', letterSpacing: '0.06em', textTransform: 'uppercase', fontWeight: 500 }}>Top sources</p>
                <QuickSources domain={domain!} opts={opts}/>
              </div>
            </div>
          </div>
        )
      )}

      {/* Pages tab */}
      {tab === 'pages' && (
        loadingTab ? <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}><Spinner size={24}/></div> : (
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)', borderRadius: '8px', overflow: 'hidden' }}>
            <DataTable
              data={pages}
              columns={[
                { key: 'pathname', label: 'Page', render: v => <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}>{String(v)}</span> },
                { key: 'visitors', label: 'Visitors', align: 'right' },
                { key: 'pageviews', label: 'Pageviews', align: 'right' },
              ]}
              emptyMessage="No page data yet"
            />
          </div>
        )
      )}

      {/* Sources tab */}
      {tab === 'sources' && (
        loadingTab ? <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}><Spinner size={24}/></div> : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)', borderRadius: '8px', overflow: 'hidden' }}>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '14px 16px 0', letterSpacing: '0.06em', textTransform: 'uppercase', fontWeight: 500 }}>All sources</p>
              <DataTable data={sources.sources} columns={[{ key: 'source', label: 'Source' }, { key: 'visitors', label: 'Visitors', align: 'right' }]} emptyMessage="No referrers yet"/>
            </div>
            {sources.utms.length > 0 && (
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)', borderRadius: '8px', overflow: 'hidden' }}>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '14px 16px 0', letterSpacing: '0.06em', textTransform: 'uppercase', fontWeight: 500 }}>UTM campaigns</p>
                <DataTable data={sources.utms} columns={[{ key: 'source', label: 'Source' }, { key: 'medium', label: 'Medium' }, { key: 'campaign', label: 'Campaign' }, { key: 'visitors', label: 'Visitors', align: 'right' }]} emptyMessage="No UTM data"/>
              </div>
            )}
          </div>
        )
      )}

      {/* Locations tab */}
      {tab === 'locations' && (
        loadingTab ? <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}><Spinner size={24}/></div> : (
          <div style={{ display: 'flex', gap: '16px' }}>
            <div style={{ flex: 1, background: 'var(--surface)', border: '1px solid var(--border-subtle)', borderRadius: '8px', overflow: 'hidden' }}>
              <DataTable data={locations.countries} columns={[{ key: 'country', label: 'Country' }, { key: 'visitors', label: 'Visitors', align: 'right' }]} emptyMessage="No location data"/>
            </div>
            <div style={{ flex: 1, background: 'var(--surface)', border: '1px solid var(--border-subtle)', borderRadius: '8px', overflow: 'hidden' }}>
              <DataTable data={locations.cities} columns={[{ key: 'city', label: 'City' }, { key: 'visitors', label: 'Visitors', align: 'right' }]} emptyMessage="No city data"/>
            </div>
          </div>
        )
      )}

      {/* Devices tab */}
      {tab === 'devices' && (
        loadingTab ? <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}><Spinner size={24}/></div> : (
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)', borderRadius: '8px', padding: '24px' }}>
            <div style={{ display: 'flex', gap: '40px', flexWrap: 'wrap' }}>
              <BarWidget data={devices.device_types} label="Device type"/>
              <BarWidget data={devices.browsers} label="Browser"/>
              <BarWidget data={devices.os} label="OS"/>
            </div>
          </div>
        )
      )}

      {/* Events tab */}
      {tab === 'events' && (
        loadingTab ? <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}><Spinner size={24}/></div> : (
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)', borderRadius: '8px', overflow: 'hidden' }}>
            <DataTable
              data={events}
              columns={[
                { key: 'event', label: 'Event name' },
                { key: 'occurrences', label: 'Total', align: 'right' },
                { key: 'visitors', label: 'Unique visitors', align: 'right' },
              ]}
              emptyMessage="No custom events tracked yet"
            />
          </div>
        )
      )}
    </div>
  )
}

function QuickPages({ domain, opts }: { domain: string; opts: Record<string, string> }) {
  const [data, setData] = useState<{ pathname: string; pageviews: number }[]>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.query(domain, 'pages', opts).then(d => { setData((d as { pathname: string; pageviews: number }[]).slice(0, 5)); setLoading(false) }).catch(() => setLoading(false))
  }, [domain, JSON.stringify(opts)])
  if (loading) return <Spinner size={16}/>
  if (!data.length) return <p style={{ fontSize: '13px', color: 'var(--text-dim)', margin: 0 }}>No data yet</p>
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {data.map(d => (
        <div key={d.pathname} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '70%' }}>{d.pathname}</span>
          <span style={{ color: 'var(--text-muted)' }}>{d.pageviews}</span>
        </div>
      ))}
    </div>
  )
}

function QuickSources({ domain, opts }: { domain: string; opts: Record<string, string> }) {
  const [data, setData] = useState<{ source: string; visitors: number }[]>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.query(domain, 'sources', opts).then(d => { setData(((d as { sources: { source: string; visitors: number }[] }).sources || []).slice(0, 5)); setLoading(false) }).catch(() => setLoading(false))
  }, [domain, JSON.stringify(opts)])
  if (loading) return <Spinner size={16}/>
  if (!data.length) return <p style={{ fontSize: '13px', color: 'var(--text-dim)', margin: 0 }}>No data yet</p>
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {data.map(d => (
        <div key={d.source} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
          <span style={{ color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '70%' }}>{d.source}</span>
          <span style={{ color: 'var(--text-muted)' }}>{d.visitors}</span>
        </div>
      ))}
    </div>
  )
}

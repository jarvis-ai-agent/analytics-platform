import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Globe, ArrowRight } from 'lucide-react'
import { api, type Site } from '../lib/api'
import { AddSiteModal } from '../components/AddSiteModal'
import { Spinner } from '../components/Spinner'

export function SitesPage() {
  const [sites, setSites] = useState<Site[]>([])
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const navigate = useNavigate()

  const load = async () => {
    setLoading(true)
    try { setSites(await api.listSites()) } catch { setSites([]) }
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  return (
    <div style={{ maxWidth: '780px', margin: '0 auto', padding: '48px 24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '40px' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: '36px', fontWeight: 400, margin: '0 0 6px', letterSpacing: '-0.02em', lineHeight: 1.1 }}>
            Analytics
          </h1>
          <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '14px' }}>
            {sites.length} site{sites.length !== 1 ? 's' : ''} tracked
          </p>
        </div>
        <button onClick={() => setShowAdd(true)} style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          padding: '10px 18px', background: 'var(--accent)', border: 'none',
          borderRadius: '8px', color: 'oklch(0.10 0.02 145)', cursor: 'pointer',
          fontSize: '14px', fontWeight: 600, fontFamily: 'var(--font-body)',
        }}>
          <Plus size={15}/> Add site
        </button>
      </div>

      {/* Site list */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}><Spinner size={24}/></div>
      ) : sites.length === 0 ? (
        <div style={{
          border: '1px dashed var(--border)', borderRadius: '12px',
          padding: '60px 40px', textAlign: 'center',
        }}>
          <Globe size={32} style={{ color: 'var(--text-dim)', marginBottom: '16px' }}/>
          <h3 style={{ margin: '0 0 8px', fontSize: '16px', fontWeight: 500 }}>No sites yet</h3>
          <p style={{ margin: '0 0 24px', color: 'var(--text-muted)', fontSize: '14px', lineHeight: 1.6 }}>
            Add your first website to start tracking visitors,<br/>pageviews, and more.
          </p>
          <button onClick={() => setShowAdd(true)} style={{
            padding: '10px 20px', background: 'var(--accent)', border: 'none',
            borderRadius: '7px', color: 'oklch(0.10 0.02 145)', cursor: 'pointer',
            fontSize: '14px', fontWeight: 600, fontFamily: 'var(--font-body)',
          }}>
            Add your first site
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1px', background: 'var(--border-subtle)', borderRadius: '10px', overflow: 'hidden', border: '1px solid var(--border-subtle)' }}>
          {sites.map(site => (
            <div key={site.id}
              onClick={() => navigate(`/sites/${encodeURIComponent(site.domain)}`)}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '18px 20px', background: 'var(--surface)',
                cursor: 'pointer', transition: 'background 0.1s',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface-2)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'var(--surface)')}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ width: 36, height: 36, borderRadius: '8px', background: 'var(--accent-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Globe size={16} style={{ color: 'var(--accent)' }}/>
                </div>
                <div>
                  <p style={{ margin: 0, fontWeight: 500, fontSize: '15px' }}>{site.name}</p>
                  <p style={{ margin: '2px 0 0', color: 'var(--text-muted)', fontSize: '12px', fontFamily: 'var(--font-mono)' }}>{site.domain}</p>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ margin: 0, fontSize: '11px', color: 'var(--text-dim)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Added</p>
                  <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-muted)' }}>{new Date(site.created_at).toLocaleDateString()}</p>
                </div>
                <ArrowRight size={16} style={{ color: 'var(--text-dim)' }}/>
              </div>
            </div>
          ))}
        </div>
      )}

      {showAdd && <AddSiteModal onClose={() => setShowAdd(false)} onAdded={() => { setShowAdd(false); load() }}/>}
    </div>
  )
}

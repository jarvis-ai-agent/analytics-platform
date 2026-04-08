import { useState } from 'react'
import { X } from 'lucide-react'
import { api } from '../lib/api'

interface Props {
  onClose: () => void
  onAdded: () => void
}

const TIMEZONES = [
  'UTC', 'Africa/Nairobi', 'America/New_York', 'America/Los_Angeles', 'America/Chicago',
  'Europe/London', 'Europe/Paris', 'Europe/Berlin', 'Asia/Tokyo', 'Asia/Singapore',
  'Asia/Dubai', 'Australia/Sydney',
]

export function AddSiteModal({ onClose, onAdded }: Props) {
  const [domain, setDomain] = useState('')
  const [name, setName] = useState('')
  const [timezone, setTimezone] = useState('UTC')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!domain.trim()) return
    setLoading(true)
    setError('')
    try {
      await api.addSite(domain.trim(), name.trim() || domain.trim(), timezone)
      onAdded()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add site')
    } finally {
      setLoading(false)
    }
  }

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '10px 14px',
    background: 'var(--surface-2)', border: '1px solid var(--border)',
    borderRadius: '6px', color: 'var(--text)', fontSize: '14px',
    fontFamily: 'var(--font-body)', outline: 'none',
    boxSizing: 'border-box',
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      background: 'oklch(0 0 0 / 0.6)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '20px',
    }} onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div style={{
        width: '100%', maxWidth: '440px',
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: '12px', padding: '28px',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 600, letterSpacing: '-0.02em' }}>Add website</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '4px' }}><X size={18}/></button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px', letterSpacing: '0.04em', textTransform: 'uppercase' }}>Domain *</label>
            <input
              style={inputStyle}
              placeholder="example.com"
              value={domain}
              onChange={e => setDomain(e.target.value)}
              required autoFocus
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px', letterSpacing: '0.04em', textTransform: 'uppercase' }}>Display name</label>
            <input style={inputStyle} placeholder={domain || 'My Website'} value={name} onChange={e => setName(e.target.value)}/>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px', letterSpacing: '0.04em', textTransform: 'uppercase' }}>Timezone</label>
            <select style={{ ...inputStyle }} value={timezone} onChange={e => setTimezone(e.target.value)}>
              {TIMEZONES.map(tz => <option key={tz} value={tz}>{tz}</option>)}
            </select>
          </div>

          {error && <p style={{ fontSize: '13px', color: 'var(--danger)', margin: 0 }}>{error}</p>}

          <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
            <button type="button" onClick={onClose} style={{
              flex: 1, padding: '10px', background: 'transparent',
              border: '1px solid var(--border)', borderRadius: '6px',
              color: 'var(--text-muted)', cursor: 'pointer', fontFamily: 'var(--font-body)', fontSize: '14px',
            }}>Cancel</button>
            <button type="submit" disabled={loading} style={{
              flex: 1, padding: '10px', background: 'var(--accent)',
              border: 'none', borderRadius: '6px',
              color: 'oklch(0.10 0.02 145)', cursor: loading ? 'not-allowed' : 'pointer',
              fontFamily: 'var(--font-body)', fontSize: '14px', fontWeight: 600,
              opacity: loading ? 0.7 : 1,
            }}>
              {loading ? 'Adding…' : 'Add site'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

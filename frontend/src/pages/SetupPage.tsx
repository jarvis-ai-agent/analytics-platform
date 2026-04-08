import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle2 } from 'lucide-react'
import { CodeBlock } from '../components/CodeBlock'
import { api } from '../lib/api'

export function SetupPage() {
  const { domain } = useParams<{ domain: string }>()
  const navigate = useNavigate()
  const backendUrl = api.backendUrl()

  const snippet = `<script async defer
  src="${backendUrl}/tracker.js"
  data-domain="${domain}">
</script>`

  const nextjsSnippet = `// app/layout.tsx or pages/_app.tsx
import Script from 'next/script'

export default function RootLayout({ children }) {
  return (
    <html>
      <head>
        <Script
          src="${backendUrl}/tracker.js"
          data-domain="${domain}"
          strategy="afterInteractive"
        />
      </head>
      <body>{children}</body>
    </html>
  )
}`

  const reactSnippet = `// In your index.html <head>:
<script async defer
  src="${backendUrl}/tracker.js"
  data-domain="${domain}">
</script>

// Or in React for custom events:
window.analytics?.track('SignUp', { plan: 'pro' })`

  return (
    <div style={{ maxWidth: '680px', margin: '0 auto', padding: '48px 24px' }}>
      <button onClick={() => navigate(`/sites/${domain}`)} style={{
        display: 'flex', alignItems: 'center', gap: '6px',
        background: 'none', border: 'none', cursor: 'pointer',
        color: 'var(--text-muted)', fontSize: '14px', fontFamily: 'var(--font-body)',
        marginBottom: '32px', padding: 0,
      }}>
        <ArrowLeft size={15}/> Back to dashboard
      </button>

      <h1 style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: '30px', fontWeight: 400, margin: '0 0 8px', letterSpacing: '-0.02em' }}>
        Install on {domain}
      </h1>
      <p style={{ color: 'var(--text-muted)', fontSize: '14px', margin: '0 0 40px' }}>
        Add the tracking snippet to your site to start collecting analytics.
      </p>

      {[
        { num: 1, title: 'Copy the snippet', content: <CodeBlock code={snippet} language="html"/> },
        {
          num: 2, title: 'Paste it in your <head> tag', content: (
            <p style={{ fontSize: '14px', color: 'var(--text-muted)', lineHeight: 1.7, margin: 0 }}>
              Place the snippet anywhere in the <code style={{ fontFamily: 'var(--font-mono)', background: 'var(--surface-2)', padding: '2px 6px', borderRadius: '4px' }}>&lt;head&gt;</code> section of your HTML. The script is async and won't block page load.
            </p>
          )
        },
        {
          num: 3, title: 'Visit your site', content: (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '14px', background: 'var(--accent-dim)', borderRadius: '8px', border: '1px solid oklch(0.70 0.18 145 / 0.2)' }}>
              <CheckCircle2 size={18} style={{ color: 'var(--accent)', flexShrink: 0 }}/>
              <p style={{ margin: 0, fontSize: '13px', color: 'oklch(0.80 0.10 145)' }}>
                After visiting your site, data will appear in the dashboard within seconds.
              </p>
            </div>
          )
        },
      ].map(step => (
        <div key={step.num} style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
            <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--accent-dim)', border: '1px solid oklch(0.70 0.18 145 / 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 600, color: 'var(--accent)', flexShrink: 0 }}>
              {step.num}
            </div>
            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 500 }}>{step.title}</h3>
          </div>
          {step.content}
        </div>
      ))}

      <hr style={{ border: 'none', borderTop: '1px solid var(--border-subtle)', margin: '32px 0' }}/>

      <h2 style={{ fontSize: '16px', fontWeight: 500, margin: '0 0 16px' }}>Framework guides</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '0 0 8px', fontWeight: 500 }}>Next.js</p>
          <CodeBlock code={nextjsSnippet} language="typescript"/>
        </div>
        <div>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '0 0 8px', fontWeight: 500 }}>React / Vite</p>
          <CodeBlock code={reactSnippet} language="javascript"/>
        </div>
      </div>

      <hr style={{ border: 'none', borderTop: '1px solid var(--border-subtle)', margin: '32px 0' }}/>

      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px', padding: '16px 20px' }}>
        <p style={{ margin: '0 0 4px', fontSize: '13px', fontWeight: 500 }}>Custom events</p>
        <p style={{ margin: '0 0 12px', fontSize: '13px', color: 'var(--text-muted)' }}>Track signups, purchases, or any user action:</p>
        <CodeBlock code={`window.analytics.track('Purchase', { value: 49.99, currency: 'USD' })`} language="javascript"/>
      </div>
    </div>
  )
}

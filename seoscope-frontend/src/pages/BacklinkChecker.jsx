import { useState } from 'react'
import { apiRequest } from '../lib/api'
import { AlertCircle, Loader, ExternalLink, Link2 } from 'lucide-react'
import './BacklinkChecker.css'

export default function BacklinkChecker({ token }) {
  const [domain, setDomain] = useState('')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleCheck = async event => {
    event.preventDefault(); setError(''); setResults(null); setLoading(true)
    try {
      const response = await apiRequest('backlinks', { method: 'POST', body: { domain: domain.trim() }, token })
      setResults(response.data)
    } catch (e) { setError(e.response?.data?.error || 'Could not inspect homepage links.') }
    finally { setLoading(false) }
  }

  return <div className="page-container">
    <div className="page-header"><h1><Link2 size={25} /> Outbound Link Inspector</h1><p>Inspect links published on a homepage, including their rel attributes. This does not discover backlinks pointing to that website.</p></div>
    <form onSubmit={handleCheck} className="auditor-form"><div className="input-group">
      <input type="text" placeholder="example.com" value={domain} onChange={e => setDomain(e.target.value)} disabled={loading} required />
      <button type="submit" disabled={loading} className="btn btn-primary">{loading ? <Loader size={18} className="spin" /> : 'Inspect links'}</button>
    </div></form>
    {error && <div className="alert alert-error"><AlertCircle size={20} />{error}</div>}
    {results && <div className="results-container">
      <div className="page-header"><h2>{results.page_title || results.domain}</h2><p>Homepage scan · {results.links_scanned} unique links found</p></div>
      <div className="backlinks-stats">
        <StatCard title="Internal links" value={results.internal_links_count} subtitle="Same website" />
        <StatCard title="External links" value={results.external_links_count} subtitle="Links to other websites" />
        <StatCard title="External dofollow" value={results.dofollow_external_count ?? 0} subtitle="No nofollow, sponsored, or UGC rel" />
      </div>
      <p className="text-muted">{results.note}</p>
      <div className="backlinks-list"><h3>Links found on homepage</h3>
        {results.links.length ? <div className="backlinks-items">{results.links.map((link, index) => <div key={link.url} className="backlink-item">
          <span className="type-badge">{link.type}</span>
          <span className={`type-badge ${link.follow_type === 'dofollow' ? 'dofollow' : 'nofollow'}`}>{link.follow_type}</span>
          <div className="backlink-anchor">{link.anchor_text || '(empty anchor text)'}</div>
          <a href={link.url} target="_blank" rel="noopener noreferrer" className="backlink-url">{link.url} <ExternalLink size={14} /></a>
        </div>)}</div> : <p>No standard web links were found on the homepage.</p>}
      </div>
    </div>}
    {!results && !loading && !error && <div className="empty-state"><div className="empty-icon"><Link2 /></div><p>Enter a public website to inspect links on its homepage.</p></div>}
  </div>
}

function StatCard({ title, value, subtitle }) {
  return <div className="stat-card"><div className="stat-title">{title}</div><div className="stat-value">{value}</div><div className="stat-subtitle">{subtitle}</div></div>
}

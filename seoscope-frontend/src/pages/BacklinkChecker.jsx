import { useState } from 'react'
import axios from 'axios'
import { AlertCircle, Loader, ExternalLink, Link2 } from 'lucide-react'
import './BacklinkChecker.css'

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api/v1'

export default function BacklinkChecker({ token }) {
  const [domain, setDomain] = useState('')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleCheck = async event => {
    event.preventDefault(); setError(''); setResults(null); setLoading(true)
    try {
      const response = await axios.post(`${API_BASE}/backlinks/check`, { domain: domain.trim() }, { headers: { Authorization: `Bearer ${token}` } })
      setResults(response.data)
    } catch (e) { setError(e.response?.data?.error || 'Could not inspect homepage links.') }
    finally { setLoading(false) }
  }

  return <div className="page-container">
    <div className="page-header"><h1><Link2 size={25} /> Homepage Link Explorer</h1><p>Inspect real internal and external links found on a public homepage. This does not estimate a site's backlink profile.</p></div>
    <form onSubmit={handleCheck} className="auditor-form"><div className="input-group">
      <input type="text" placeholder="example.com" value={domain} onChange={e => setDomain(e.target.value)} disabled={loading} required />
      <button type="submit" disabled={loading} className="btn btn-primary">{loading ? <Loader size={18} className="spin" /> : 'Inspect links'}</button>
    </div></form>
    {error && <div className="alert alert-error"><AlertCircle size={20} />{error}</div>}
    {results && <div className="results-container">
      <div className="page-header"><h2>{results.page_title || results.domain}</h2><p>Homepage scan · {results.links_scanned} unique links found</p></div>
      <div className="backlinks-stats">
        <StatCard title="Internal links" value={results.internal_links_count} subtitle="Same website" />
        <StatCard title="External links" value={results.external_links_count} subtitle="Other websites" />
      </div>
      <p className="text-muted">{results.note}</p>
      <div className="backlinks-list"><h3>Links found on homepage</h3>
        {results.links.length ? <div className="backlinks-items">{results.links.map((link, index) => <div key={link.url} className="backlink-item">
          <span className={`type-badge ${link.type === 'internal' ? 'dofollow' : 'nofollow'}`}>{link.type}</span>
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

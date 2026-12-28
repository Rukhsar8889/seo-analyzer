import { useEffect, useState } from 'react'
import { apiRequest } from '../lib/api'
import { AlertCircle, Loader, ExternalLink, Link2, ShieldCheck } from 'lucide-react'
import './BacklinkChecker.css'

export default function BacklinkChecker({ token }) {
  const [domain, setDomain] = useState('')
  const [sourcesText, setSourcesText] = useState('')
  const [results, setResults] = useState(null)
  const [verified, setVerified] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(false)
  const [verifyLoading, setVerifyLoading] = useState(false)
  const [error, setError] = useState('')
  const [verifyError, setVerifyError] = useState('')

  useEffect(() => {
    apiRequest('backlink-checks', { method: 'GET', token })
      .then(response => setHistory(Array.isArray(response.data) ? response.data : []))
      .catch(() => {})
  }, [token])

  const handleCheck = async event => {
    event.preventDefault(); setError(''); setResults(null); setLoading(true)
    try {
      const response = await apiRequest('backlinks', { method: 'POST', body: { domain: domain.trim() }, token })
      setResults(response.data)
    } catch (e) { setError(e.response?.data?.error || 'Could not inspect homepage links.') }
    finally { setLoading(false) }
  }

  const handleVerify = async event => {
    event.preventDefault(); setVerifyError(''); setVerified(null)
    const source_urls = [...new Set(sourcesText.split(/\r?\n/).map(value => value.trim()).filter(Boolean))]
    if (!source_urls.length) { setVerifyError('Add source page URLs, one per line.'); return }
    if (source_urls.length > 15) { setVerifyError('Please verify up to 15 source pages per batch.'); return }
    setVerifyLoading(true)
    try {
      const response = await apiRequest('verify-backlinks', { method: 'POST', body: { domain: domain.trim(), source_urls }, token })
      setVerified(response.data)
      setHistory(current => [...response.data.results, ...current].slice(0, 100))
    } catch (e) { setVerifyError(e.response?.data?.error || 'Could not verify those source pages.') }
    finally { setVerifyLoading(false) }
  }

  return <div className="page-container">
    <div className="page-header"><h1><Link2 size={25} /> Backlink Workspace</h1><p>Inspect homepage outbound links and verify source pages you provide. No links are created automatically.</p></div>
    <form onSubmit={handleCheck} className="auditor-form"><div className="input-group">
      <input type="text" placeholder="Your target website, e.g. example.com" value={domain} onChange={e => setDomain(e.target.value)} disabled={loading || verifyLoading} required />
      <button type="submit" disabled={loading || verifyLoading} className="btn btn-primary">{loading ? <Loader size={18} className="spin" /> : 'Inspect homepage'}</button>
    </div></form>
    {error && <div className="alert alert-error"><AlertCircle size={20} />{error}</div>}

    <section className="backlink-verify-panel">
      <div><h2><ShieldCheck size={21} /> Verify source pages</h2><p>Paste up to 15 public source URLs, one per line. We check whether each page links to your target domain, read its rel attributes, and save the results to your account.</p></div>
      <form onSubmit={handleVerify}>
        <textarea rows={6} value={sourcesText} onChange={e => setSourcesText(e.target.value)} placeholder={'https://publication.com/article-one\nhttps://directory.org/listing'} disabled={verifyLoading} />
        <button type="submit" className="btn btn-primary" disabled={verifyLoading || !domain.trim()}>{verifyLoading ? <Loader size={18} className="spin" /> : 'Verify source pages'}</button>
      </form>
      {verifyError && <div className="alert alert-error"><AlertCircle size={20} />{verifyError}</div>}
      {verified && <div className="backlink-verification-summary"><strong>{verified.found} links found</strong><span>{verified.dofollow_found} found with default dofollow</span><span>{verified.checked} source pages checked</span><small>{verified.note}</small></div>}
    </section>

    {results && <div className="results-container">
      <div className="page-header"><h2>{results.page_title || results.domain}</h2><p>Homepage scan · {results.links_scanned} unique links found</p></div>
      <div className="backlinks-stats">
        <StatCard title="Internal links" value={results.internal_links_count} subtitle="Same website" />
        <StatCard title="External links" value={results.external_links_count} subtitle="Links to other websites" />
        <StatCard title="External dofollow" value={results.dofollow_external_count ?? 0} subtitle="No nofollow, sponsored, or UGC rel" />
      </div>
      <p className="text-muted">{results.note}</p>
      <div className="backlinks-list"><h3>Links found on homepage</h3>
        {results.links.length ? <div className="backlinks-items">{results.links.map(link => <div key={link.url} className="backlink-item">
          <span className="type-badge">{link.type}</span>
          <span className={`type-badge ${link.follow_type === 'dofollow' ? 'dofollow' : 'nofollow'}`}>{link.follow_type}</span>
          <div className="backlink-anchor">{link.anchor_text || '(empty anchor text)'}</div>
          <a href={link.url} target="_blank" rel="noopener noreferrer" className="backlink-url">{link.url} <ExternalLink size={14} /></a>
        </div>)}</div> : <p>No standard web links were found on the homepage.</p>}
      </div>
    </div>}

    <section className="backlink-history"><h2>Recent verified sources</h2>
      {history.length ? <div className="backlink-history-table"><table><thead><tr><th>Source page</th><th>Target page</th><th>Anchor</th><th>Follow type</th><th>Checked</th></tr></thead>
        <tbody>{history.map(row => <tr key={row.id}><td><a href={row.source_url} target="_blank" rel="noopener noreferrer">{row.source_url}</a><small>{row.verification_status}</small></td><td>{row.target_url ? <a href={row.target_url} target="_blank" rel="noopener noreferrer">{row.target_url}</a> : '—'}</td><td>{row.anchor_text || '—'}</td><td>{row.follow_type || 'unknown'}</td><td>{row.checked_at ? new Date(row.checked_at).toLocaleString() : '—'}</td></tr>)}</tbody>
      </table></div> : <p className="text-muted">Verified results will appear here after your first check.</p>}
      <p className="text-muted">This verifies only URLs you enter. It is not a complete backlink index or a ranking-value estimate.</p>
    </section>
  </div>
}

function StatCard({ title, value, subtitle }) {
  return <div className="stat-card"><div className="stat-title">{title}</div><div className="stat-value">{value}</div><div className="stat-subtitle">{subtitle}</div></div>
}

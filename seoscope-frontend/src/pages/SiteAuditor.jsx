import { useState } from 'react'
import { apiRequest } from '../lib/api'
import { AlertCircle, Loader, Download, Globe2 } from 'lucide-react'
import './SiteAuditor.css'

export default function SiteAuditor({ token }) {
  const [url, setUrl] = useState('')
  const [results, setResults] = useState(null)
  const [crawlResults, setCrawlResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [mode, setMode] = useState('')
  const [error, setError] = useState('')

  const normalizedUrl = () => {
    const value = url.trim()
    return /^https?:\/\//i.test(value) ? value : `https://${value}`
  }

  const handleAnalyze = async (e) => {
    e.preventDefault()
    setError(''); setResults(null); setCrawlResults(null); setMode('page'); setLoading(true)
    try {
      const response = await apiRequest('analyze', { method: 'POST', body: { url: normalizedUrl() }, token })
      setResults(response.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to analyze website. Please try again.')
    } finally { setLoading(false); setMode('') }
  }

  const handleCrawl = async () => {
    setError(''); setResults(null); setCrawlResults(null); setMode('crawl'); setLoading(true)
    try {
      const response = await apiRequest('crawl', { method: 'POST', body: { url: normalizedUrl() }, token })
      setCrawlResults(response.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to crawl this website. Please try again.')
    } finally { setLoading(false); setMode('') }
  }

  const exportCrawl = () => {
    if (!crawlResults) return
    const blob = new Blob([JSON.stringify(crawlResults, null, 2)], { type: 'application/json' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `seoscope-crawl-${new URL(crawlResults.site).hostname}.json`
    link.click()
    URL.revokeObjectURL(link.href)
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>🔍 Technical SEO Auditor</h1>
        <p>Run a page check or crawl up to 20 same-site pages for practical technical and on-page issues.</p>
      </div>

      <form onSubmit={handleAnalyze} className="auditor-form">
        <div className="input-group">
          <input type="text" placeholder="Enter website URL (e.g., example.com)" value={url} onChange={e => setUrl(e.target.value)} disabled={loading} required />
          <button type="submit" disabled={loading} className="btn btn-primary">
            {loading && mode === 'page' ? <Loader size={18} className="spin" /> : 'Analyze page'}
          </button>
          <button type="button" disabled={loading || !url.trim()} className="btn btn-secondary" onClick={handleCrawl}>
            {loading && mode === 'crawl' ? <Loader size={18} className="spin" /> : <><Globe2 size={17} /> Crawl site</>}
          </button>
        </div>
      </form>

      {error && <div className="alert alert-error"><AlertCircle size={20} />{error}</div>}

      {results && <div className="results-container">
        <div className="score-card">
          <h2>On-page heuristic score</h2>
          <div className="score-display">
            <div className={`score-number ${results.seo_score >= 70 ? 'good' : results.seo_score >= 50 ? 'medium' : 'poor'}`}>{results.seo_score}</div>
            <p>{results.seo_score >= 70 ? 'Good baseline' : results.seo_score >= 50 ? 'Needs improvement' : 'Priority fixes needed'}</p>
          </div>
        </div>
        <div className="metrics-grid">
          <MetricCard title="Page Title" value={results.title || 'Not found'} />
          <MetricCard title="Meta Description" value={results.meta_description || 'Not found'} />
          <MetricCard title="H1 Tags" value={results.h1_count} />
          <MetricCard title="H2 Tags" value={results.h2_count} />
          <MetricCard title="Total Images" value={results.images_count} />
          <MetricCard title="Images Without Alt" value={results.images_without_alt} warning={results.images_without_alt > 0} />
          <MetricCard title="Word Count" value={results.word_count} />
          <MetricCard title="HTML Response Time" value={`${results.load_time}s`} />
        </div>
        {results.recommendations?.length > 0 && <div className="recommendations"><h3>Recommendations</h3><ul>{results.recommendations.map((rec, idx) => <li key={idx}>{rec}</li>)}</ul></div>}
        <p className="text-muted">{results.scoring_note}</p>
      </div>}

      {crawlResults && <div className="results-container crawl-results">
        <div className="crawl-heading">
          <div><h2>Technical crawl: {crawlResults.site}</h2><p>{crawlResults.scanned_pages} pages scanned · up to {crawlResults.max_pages} · {crawlResults.complete ? 'queue completed' : 'page limit reached'}</p></div>
          <button type="button" className="btn btn-secondary" onClick={exportCrawl}><Download size={16} /> Export JSON</button>
        </div>
        <div className="metrics-grid">
          <MetricCard title="High priority" value={crawlResults.issue_counts.high} warning={crawlResults.issue_counts.high > 0} />
          <MetricCard title="Medium priority" value={crawlResults.issue_counts.medium} warning={crawlResults.issue_counts.medium > 0} />
          <MetricCard title="Low priority" value={crawlResults.issue_counts.low} />
          <MetricCard title="Pages scanned" value={crawlResults.scanned_pages} />
        </div>
        <p className="text-muted">{crawlResults.note}</p>
        <div className="crawl-table-wrap"><table className="crawl-table"><thead><tr><th>Page</th><th>Title</th><th>H1</th><th>Images missing alt</th><th>Internal links</th><th>Indexing</th></tr></thead>
          <tbody>{crawlResults.pages.map(page => <tr key={page.url}><td><a href={page.url} target="_blank" rel="noopener noreferrer">{new URL(page.url).pathname || '/'}</a></td><td>{page.title || 'Missing'}</td><td>{page.h1_count}</td><td>{page.images_without_alt}</td><td>{page.internal_links}</td><td>{page.noindex ? 'Noindex' : 'Indexable'}</td></tr>)}</tbody>
        </table></div>
        <div className="recommendations"><h3>Issues found</h3>
          {crawlResults.issues.length ? <ul>{crawlResults.issues.map((issue, idx) => <li key={idx}><strong>{issue.severity}</strong> · {issue.message} {issue.url && <a href={issue.url} target="_blank" rel="noopener noreferrer">{issue.url}</a>} {issue.urls && `(${issue.urls.length} pages)`}</li>)}</ul> : <p>No issues were found in the scanned pages.</p>}
        </div>
      </div>}

      {!results && !crawlResults && !loading && !error && <div className="empty-state"><div className="empty-icon">🌐</div><p>Analyze one page or start a limited technical crawl.</p></div>}
    </div>
  )
}

function MetricCard({ title, value, warning }) {
  const displayValue = value === null || value === undefined ? 'N/A' : String(value)
  return <div className={`metric-card ${warning ? 'warning' : ''}`}><div className="metric-title">{title}</div><div className="metric-value">{displayValue}</div></div>
}

import { useMemo, useState } from 'react'
import { FileText, Save, Download, WandSparkles, Plus, Trash2 } from 'lucide-react'
import './ContentStudio.css'

const STORAGE_KEY = 'seoscope-content-drafts-v1'
const readDrafts = () => { try { const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); return Array.isArray(value) ? value : [] } catch { return [] } }

export default function ContentStudio() {
  const [initialDraft] = useState(() => readDrafts()[0] || {})
  const [drafts, setDrafts] = useState(readDrafts)
  const [activeId, setActiveId] = useState(initialDraft.id || null)
  const [topic, setTopic] = useState(initialDraft.topic || '')
  const [keyword, setKeyword] = useState(initialDraft.keyword || '')
  const [audience, setAudience] = useState(initialDraft.audience || '')
  const [intent, setIntent] = useState(initialDraft.intent || 'informational')
  const [outline, setOutline] = useState(initialDraft.outline || [])
  const [title, setTitle] = useState(initialDraft.title || '')
  const [description, setDescription] = useState(initialDraft.description || '')
  const [body, setBody] = useState(initialDraft.body || '')

  const wordCount = useMemo(() => body.trim().split(/\s+/).filter(Boolean).length, [body])
  const keywordCount = useMemo(() => {
    if (!keyword.trim() || !body.trim()) return 0
    return (body.toLowerCase().match(new RegExp(keyword.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')) || []).length
  }, [body, keyword])

  const makeOutline = () => {
    const subject = topic.trim() || keyword.trim()
    if (!subject) return
    const person = audience.trim() || 'your target audience'
    setTitle(title || `${subject}: practical guide for ${person}`)
    setDescription(description || `Learn what to know about ${subject}, how to evaluate your options, and practical next steps for ${person}.`)
    setOutline([
      { heading: `What is ${subject}?`, prompt: 'Define the topic clearly and cite reliable sources for factual claims.' },
      { heading: `Why ${subject} matters to ${person}`, prompt: 'Explain the audience problem and the practical outcome they need.' },
      { heading: `How to approach ${subject}`, prompt: 'Break the process into steps. Add examples that you can verify.' },
      { heading: `Common mistakes and how to avoid them`, prompt: 'List specific pitfalls and evidence-based ways to address them.' },
      { heading: 'How to compare your options', prompt: 'Give readers a fair checklist and explain tradeoffs.' },
      { heading: 'Frequently asked questions', prompt: `Answer real questions about ${keyword.trim() || subject}; verify each answer.` },
      { heading: 'Conclusion and next steps', prompt: 'Summarize the useful actions and include one relevant call to action.' },
    ])
    setBody(current => current || [`# ${title || subject}`, '', ...[
      `## What is ${subject}?`, `## Why ${subject} matters to ${person}`, `## How to approach ${subject}`,
      '## Common mistakes and how to avoid them', '## How to compare your options', '## Frequently asked questions', '## Conclusion and next steps'
    ].flatMap(section => [section, '', '[Write a clear, sourced answer here.]', ''])].join('\n'))
  }

  const save = () => {
    const draft = { id: activeId || crypto.randomUUID(), topic, keyword, audience, intent, title, description, outline, body, updatedAt: new Date().toISOString() }
    const next = [draft, ...drafts.filter(item => item.id !== draft.id)]
    setDrafts(next); setActiveId(draft.id); localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  }

  const load = (draft) => {
    setActiveId(draft.id); setTopic(draft.topic || ''); setKeyword(draft.keyword || ''); setAudience(draft.audience || '')
    setIntent(draft.intent || 'informational'); setTitle(draft.title || ''); setDescription(draft.description || '')
    setOutline(draft.outline || []); setBody(draft.body || '')
  }

  const newDraft = () => { setActiveId(null); setTopic(''); setKeyword(''); setAudience(''); setIntent('informational'); setTitle(''); setDescription(''); setOutline([]); setBody('') }
  const removeDraft = (id) => {
    const next = drafts.filter(item => item.id !== id); setDrafts(next); localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    if (id === activeId) newDraft()
  }
  const exportMarkdown = () => {
    const markdown = [`# ${title || topic || 'Untitled article'}`, '', description, '', body].join('\n')
    const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([markdown], { type: 'text/markdown' }))
    link.download = `${(title || topic || 'article').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.md`
    link.click(); URL.revokeObjectURL(link.href)
  }

  return <div className="page-container content-studio">
    <div className="page-header"><h1><FileText size={25} /> Content Studio</h1><p>Build an SEO article brief, outline, and editable draft. Verify facts and sources before publishing.</p></div>
    <div className="content-layout">
      <aside className="draft-sidebar"><button className="content-new" onClick={newDraft}><Plus size={17} /> New draft</button><h3>Saved drafts</h3>
        {drafts.length ? drafts.map(item => <div className={`draft-row ${activeId === item.id ? 'active' : ''}`} key={item.id}>
          <button onClick={() => load(item)}><strong>{item.title || item.topic || 'Untitled article'}</strong><small>{new Date(item.updatedAt).toLocaleDateString()}</small></button>
          <button aria-label="Delete draft" onClick={() => removeDraft(item.id)}><Trash2 size={15} /></button>
        </div>) : <p className="content-muted">Drafts are saved in this browser.</p>}
      </aside>
      <main className="content-main">
        <section className="content-panel"><h2>Article brief</h2><div className="brief-grid">
          <label>Topic<input value={topic} onChange={e => setTopic(e.target.value)} placeholder="e.g. technical SEO for small businesses" /></label>
          <label>Primary keyword<input value={keyword} onChange={e => setKeyword(e.target.value)} placeholder="Target search phrase" /></label>
          <label>Target audience<input value={audience} onChange={e => setAudience(e.target.value)} placeholder="Who is this for?" /></label>
          <label>Search intent<select value={intent} onChange={e => setIntent(e.target.value)}><option value="informational">Informational</option><option value="commercial">Commercial investigation</option><option value="transactional">Transactional</option><option value="navigational">Navigational</option></select></label>
        </div><div className="content-actions"><button className="content-primary" onClick={makeOutline}><WandSparkles size={17} /> Create outline</button><button onClick={save}><Save size={16} /> Save draft</button></div></section>
        <section className="content-panel"><h2>Search preview</h2><label>SEO title<input maxLength={70} value={title} onChange={e => setTitle(e.target.value)} placeholder="Write a clear, useful title" /></label><small>{title.length}/70 characters</small><label>Meta description<textarea maxLength={180} rows={3} value={description} onChange={e => setDescription(e.target.value)} placeholder="Summarize the page accurately for searchers" /></label><small>{description.length}/180 characters</small></section>
        {outline.length > 0 && <section className="content-panel"><h2>Suggested outline</h2><ol className="outline-list">{outline.map((item, i) => <li key={i}><strong>{item.heading}</strong><span>{item.prompt}</span></li>)}</ol></section>}
        <section className="content-panel"><div className="editor-heading"><h2>Article draft</h2><div><span>{wordCount} words · keyword used {keywordCount} times</span><button onClick={exportMarkdown} disabled={!body.trim()}><Download size={16} /> Export .md</button></div></div>
          <textarea className="article-editor" value={body} onChange={e => setBody(e.target.value)} placeholder="Create an outline above, then write and edit your article here. Add links to trustworthy sources for claims and statistics." rows={24} />
          <p className="content-muted">This editor does not generate AI text yet. Draft text stays in this browser until you export it. No SEO volume, ranking, or factual claims are generated.</p>
        </section>
      </main>
    </div>
  </div>
}

import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { marked } from 'marked'
import DOMPurify from 'dompurify'
import { news, formatDate } from './content.js'
import { Icon, Link } from './ui.jsx'
import { NewsCard } from './Home.jsx'

marked.setOptions({ gfm: true, breaks: false })

// Tautan eksternal di artikel dibuka di tab baru
DOMPurify.addHook('afterSanitizeAttributes', (node) => {
  if (node.tagName === 'A' && /^https?:/i.test(node.getAttribute('href') || '')) {
    node.setAttribute('target', '_blank')
    node.setAttribute('rel', 'noopener noreferrer')
  }
})

const readingTime = (text) => Math.max(1, Math.round(text.trim().split(/\s+/).length / 200))

export function NewsList() {
  const root = useRef(null)
  const [cat, setCat] = useState('Semua')
  const [q, setQ] = useState('')
  const cats = useMemo(() => ['Semua', ...new Set(news.map((n) => n.category))], [])
  const list = news.filter((n) =>
    (cat === 'Semua' || n.category === cat) &&
    (!q || `${n.title} ${n.excerpt} ${n.body}`.toLowerCase().includes(q.toLowerCase())))

  useEffect(() => { document.title = 'Berita — Demi Bumi Palu' }, [])

  useGSAP(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    gsap.from('.page-hero > .container > *', { y: 40, opacity: 0, duration: .9, stagger: .08, ease: 'power4.out' })
  }, { scope: root })

  useGSAP(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    gsap.from('.news-grid .news-card', { y: 50, opacity: 0, duration: .7, stagger: .07, ease: 'power3.out' })
  }, { scope: root, dependencies: [cat, q], revertOnUpdate: true })

  return (
    <div ref={root}>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Kabar terbaru</span>
          <h1 className="page-title">Berita &amp; artikel</h1>
          <p className="page-lead">Cerita kegiatan, liputan forum, dan tulisan dari tim Demi Bumi Palu.</p>
          <div className="news-tools">
            <div className="chips" role="tablist" aria-label="Kategori">
              {cats.map((c) => (
                <button key={c} role="tab" aria-selected={cat === c} className={`chip ${cat === c ? 'on' : ''}`} onClick={() => setCat(c)}>{c}</button>
              ))}
            </div>
            <label className="search">
              <Icon name="search" size={18} />
              <input type="search" placeholder="Cari berita…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari berita" />
            </label>
          </div>
        </div>
      </section>

      <section className="container news-page">
        {list.length ? (
          <div className="news-grid">
            {list.map((n, i) => <NewsCard key={n.slug} n={n} big={i === 0 && cat === 'Semua' && !q} />)}
          </div>
        ) : (
          <p className="empty">Belum ada berita yang cocok.</p>
        )}
      </section>
    </div>
  )
}

export function NewsDetail({ slug }) {
  const root = useRef(null)
  const [copied, setCopied] = useState(false)
  const idx = news.findIndex((n) => n.slug === slug)
  const n = news[idx]
  const html = useMemo(() => (n ? DOMPurify.sanitize(marked.parse(n.body)) : ''), [n])
  const newer = idx > 0 ? news[idx - 1] : null
  const older = idx >= 0 && idx < news.length - 1 ? news[idx + 1] : null
  const related = n ? news.filter((x) => x.slug !== slug && x.category === n.category).slice(0, 3) : []

  useEffect(() => {
    document.title = n ? `${n.title} — Demi Bumi Palu` : 'Berita tidak ditemukan — Demi Bumi Palu'
  }, [n])

  useGSAP(() => {
    if (!n || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } })
    tl.from('.article-head > *', { y: 40, opacity: 0, duration: .9, stagger: .08 })
      .from('.article-cover', { clipPath: 'inset(10% 10% 10% 10% round 32px)', opacity: 0, duration: 1.2 }, '-=.6')
      .from('.article-body > *', { y: 24, opacity: 0, duration: .6, stagger: .04 }, '-=.7')
  }, { scope: root, dependencies: [slug] })

  if (!n) {
    return (
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">404</span>
          <h1 className="page-title">Berita tidak ditemukan</h1>
          <p className="page-lead">Berita ini mungkin sudah dihapus atau alamatnya berubah.</p>
          <Link to="/berita" className="btn btn-amber"><Icon name="back" size={18} /> Semua berita</Link>
        </div>
      </section>
    )
  }

  const url = typeof location !== 'undefined' ? location.href : ''
  const share = async () => {
    if (navigator.share) { try { await navigator.share({ title: n.title, text: n.excerpt, url }) } catch { /* dibatalkan */ } }
    else copy()
  }
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { /* abaikan */ }
  }

  return (
    <article ref={root} className="article">
      <header className="container article-head">
        <Link to="/berita" className="back-link"><Icon name="back" size={18} /> Semua berita</Link>
        <span className="tag tag-static">{n.category}</span>
        <h1 className="article-title">{n.title}</h1>
        {n.excerpt && <p className="page-lead">{n.excerpt}</p>}
        <div className="article-meta">
          <span>{n.author}</span><i />
          <time dateTime={String(n.date).slice(0, 10)}>{formatDate(n.date)}</time><i />
          <span>{readingTime(n.body)} menit baca</span>
        </div>
      </header>

      {n.cover && <div className="container"><img className="article-cover" src={n.cover} alt="" /></div>}

      <div className="container article-wrap">
        <div className="article-body" dangerouslySetInnerHTML={{ __html: html }} />
        <aside className="article-share">
          <b>Bagikan</b>
          <button className="btn btn-outline" onClick={share}><Icon name="share" size={18} /> Bagikan</button>
          <button className="btn btn-outline" onClick={copy}><Icon name="copy" size={18} /> {copied ? 'Tersalin!' : 'Salin tautan'}</button>
          <a className="btn btn-outline" target="_blank" rel="noreferrer"
            href={`https://wa.me/?text=${encodeURIComponent(`${n.title} ${url}`)}`}><Icon name="chat" size={18} /> WhatsApp</a>
        </aside>
      </div>

      {(newer || older) && (
        <nav className="container article-nav" aria-label="Berita lain">
          {older ? <Link to={`/berita/${older.slug}`} className="an-item"><span><Icon name="back" size={16} /> Sebelumnya</span><b>{older.title}</b></Link> : <span />}
          {newer ? <Link to={`/berita/${newer.slug}`} className="an-item right"><span>Berikutnya <Icon name="arrow" size={16} /></span><b>{newer.title}</b></Link> : <span />}
        </nav>
      )}

      {related.length > 0 && (
        <section className="container news-page">
          <h2 className="related-title">Berita terkait</h2>
          <div className="news-grid">{related.map((r) => <NewsCard key={r.slug} n={r} />)}</div>
        </section>
      )}
    </article>
  )
}

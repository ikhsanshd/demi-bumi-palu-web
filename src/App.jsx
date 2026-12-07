import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import Lenis from 'lenis'
import { site } from './content.js'
import { Link, navigate, useLocation } from './ui.jsx'
import Home from './Home.jsx'
import { NewsList, NewsDetail } from './News.jsx'

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP)

const NAV = [
  ['tentang', 'Tentang'],
  ['pilar', 'Pilar'],
  ['kegiatan', 'Kegiatan'],
  ['/berita', 'Berita'],
  ['tim', 'Tim'],
  ['kolaborasi', 'Kolaborasi'],
]

export default function App() {
  const { path, hash } = useLocation()
  const lenisRef = useRef(null)
  const navRef = useRef(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const contact = site.contact || {}

  // Scroll halus (Lenis) yang tersinkron dengan ScrollTrigger
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true })
    lenisRef.current = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (t) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => { gsap.ticker.remove(tick); lenis.destroy(); lenisRef.current = null }
  }, [])

  const scrollToId = (id, immediate = false) => {
    const el = document.getElementById(id)
    if (!el) return
    if (lenisRef.current) lenisRef.current.scrollTo(el, { offset: -70, duration: 1.4, immediate })
    else el.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth' })
  }

  // Pindah halaman: kembali ke atas, atau ke bagian yang dituju (#id)
  useEffect(() => {
    setMenuOpen(false)
    const t = setTimeout(() => {
      ScrollTrigger.refresh()
      if (hash) scrollToId(hash, true)
      else if (lenisRef.current) lenisRef.current.scrollTo(0, { immediate: true })
      else scrollTo(0, 0)
    }, 60)
    return () => clearTimeout(t)
  }, [path, hash])

  const go = (e, target) => {
    e.preventDefault()
    setMenuOpen(false)
    if (target.startsWith('/')) return navigate(target)
    if (path === '/') { history.replaceState({}, '', '/#' + target); scrollToId(target) }
    else navigate('/#' + target)
  }

  // Navigasi: berubah jadi kapsul saat di-scroll, sembunyi saat turun, muncul saat naik
  useGSAP(() => {
    const nav = navRef.current
    ScrollTrigger.create({
      start: 'top -80',
      onUpdate: (self) => {
        nav.classList.toggle('is-solid', self.scroll() > 80)
        nav.classList.toggle('is-hidden', self.direction === 1 && self.scroll() > 600)
      },
    })
    gsap.to('.progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } })
  })

  let page
  const m = path.match(/^\/berita\/([^/]+)$/)
  if (path === '/') page = <Home go={go} />
  else if (path === '/berita') page = <NewsList />
  else if (m) page = <NewsDetail slug={decodeURIComponent(m[1])} />
  else page = <NotFound />

  const isActive = (t) => (t.startsWith('/') ? path.startsWith(t) : false)

  return (
    <>
      <div className="progress" aria-hidden="true" />

      <header ref={navRef} className={`nav ${menuOpen ? 'menu-open' : ''} ${path !== '/' ? 'is-solid' : ''}`}>
        <a href="/" className="nav-logo" onClick={(e) => { e.preventDefault(); navigate('/') }}>
          <img src="/img/logo.png" alt="Demi Bumi Palu" />
        </a>
        <nav className="nav-links" aria-label="Menu utama">
          {NAV.map(([t, label]) => (
            <a key={t} href={t.startsWith('/') ? t : `/#${t}`} className={isActive(t) ? 'active' : ''} onClick={(e) => go(e, t)}>{label}</a>
          ))}
        </nav>
        <a href="/#kontak" className="btn btn-amber nav-cta" onClick={(e) => go(e, 'kontak')}>Kolaborasi</a>
        <button className="burger" aria-label="Buka menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((v) => !v)}>
          <span /><span />
        </button>
      </header>
      <div className={`mobile-menu ${menuOpen ? 'open' : ''}`}>
        {[...NAV, ['kontak', 'Kontak']].map(([t, label]) => (
          <a key={t} href={t.startsWith('/') ? t : `/#${t}`} onClick={(e) => go(e, t)}>{label}</a>
        ))}
      </div>

      <main key={path}>{page}</main>

      <footer>
        <div className="container foot-grid">
          <div>
            <img src="/img/logo.png" alt="Demi Bumi Palu" className="foot-logo" />
            <p>Organisasi pemuda untuk pembangunan berkelanjutan di Sulawesi Tengah.</p>
          </div>
          <div>
            <b>Navigasi</b>
            {NAV.map(([t, label]) => <a key={t} href={t.startsWith('/') ? t : `/#${t}`} onClick={(e) => go(e, t)}>{label}</a>)}
          </div>
          <div>
            <b>Ikuti kami</b>
            {contact.instagram && <a href={contact.instagram} target="_blank" rel="noreferrer">Instagram</a>}
            {contact.whatsapp && <a href={contact.whatsapp} target="_blank" rel="noreferrer">WhatsApp</a>}
            {contact.linkedin && <a href={contact.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>}
            {contact.email && <a href={`mailto:${contact.email}`}>{contact.email}</a>}
          </div>
        </div>
        <div className="footer-giant" aria-hidden="true">Demi Bumi Palu</div>
        <div className="container copy">© {new Date().getFullYear()} Demi Bumi Palu. Hak cipta dilindungi.</div>
      </footer>
    </>
  )
}

function NotFound() {
  useEffect(() => { document.title = 'Halaman tidak ditemukan — Demi Bumi Palu' }, [])
  return (
    <section className="page-hero">
      <div className="container">
        <span className="eyebrow">404</span>
        <h1 className="page-title">Halaman tidak ditemukan</h1>
        <p className="page-lead">Halaman yang Anda cari mungkin sudah dipindahkan atau dihapus.</p>
        <Link to="/" className="btn btn-amber">Kembali ke beranda</Link>
      </div>
    </section>
  )
}

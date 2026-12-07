import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import Lenis from 'lenis'
import {
  contact, stats, manifesto, pillars, activities, otherActivities, gallery,
  team, communities, partners, awards, programs,
} from './data.js'

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP)

const NAV = [
  ['tentang', 'Tentang'],
  ['pilar', 'Pilar'],
  ['kegiatan', 'Kegiatan'],
  ['tim', 'Tim'],
  ['kolaborasi', 'Kolaborasi'],
]

const ICONS = {
  chart: <><path d="M3 3v18h18" /><path d="M7 15l4-4 3 3 5-6" /></>,
  media: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></>,
  calendar: <><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M3 10h18M8 2v4M16 2v4" /></>,
  store: <><path d="M3 9l2-5h14l2 5" /><path d="M3 9v11h18V9" /><path d="M3 9h18" /></>,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  medal: <><circle cx="12" cy="9" r="6" /><path d="M8.5 14 7 22l5-3 5 3-1.5-8" /></>,
  pin: <><path d="M12 22c4-3 7-6.5 7-11a7 7 0 1 0-14 0c0 4.5 3 8 7 11Z" /><circle cx="12" cy="11" r="2.5" /></>,
  mail: <><rect x="2" y="4" width="20" height="16" rx="2" /><path d="M22 6l-10 7L2 6" /></>,
  chat: <path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 21l2.1-5.4A8.5 8.5 0 1 1 21 11.5z" />,
  insta: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" /></>,
  link: <><rect x="2" y="2" width="20" height="20" rx="3" /><path d="M8 11v5M8 8v.01M12 16v-5M16 16v-3a2 2 0 0 0-4 0" /></>,
}

function Icon({ name, size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  )
}

function Marquee({ items, className = '', reverse = false }) {
  const row = items.map((t, i) => <span key={i} className="mq-item">{t}<i className="mq-dot" /></span>)
  return (
    <div className={`marquee ${className}`} aria-hidden="true">
      <div className={`mq-track ${reverse ? 'rev' : ''}`}>{row}{row}</div>
    </div>
  )
}

export default function App() {
  const root = useRef(null)
  const lenisRef = useRef(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [sent, setSent] = useState(false)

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

  const go = (e, id) => {
    e.preventDefault()
    setMenuOpen(false)
    const el = document.getElementById(id)
    if (!el) return
    if (lenisRef.current) lenisRef.current.scrollTo(el, { offset: -70, duration: 1.4 })
    else el.scrollIntoView({ behavior: 'smooth' })
  }

  useGSAP(() => {
    // Navigasi: berubah jadi kapsul saat di-scroll, sembunyi saat turun, muncul saat naik
    const nav = root.current.querySelector('.nav')
    ScrollTrigger.create({
      start: 'top -80',
      onUpdate: (self) => {
        nav.classList.toggle('is-solid', self.scroll() > 80)
        nav.classList.toggle('is-hidden', self.direction === 1 && self.scroll() > 600)
      },
    })
    gsap.to('.progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } })

    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ease = 'power4.out'

      // Tirai pembuka
      const intro = gsap.timeline({ defaults: { ease } })
      intro
        .from('.curtain-logo', { opacity: 0, scale: .8, duration: .6 })
        .to('.curtain-logo', { opacity: 0, y: -30, duration: .4, delay: .25 })
        .to('.curtain', { yPercent: -100, duration: 1, ease: 'expo.inOut' }, '-=.15')
        .set('.curtain', { display: 'none' })

      // Judul beranda huruf demi huruf
      const split = SplitText.create('.hero-title .line', { type: 'chars', mask: 'chars' })
      intro
        .from(split.chars, { yPercent: 120, duration: 1.1, stagger: .035 }, '-=.55')
        .from('.hero-top > *', { y: 30, opacity: 0, duration: .8, stagger: .1 }, '-=.9')
        .from('.hero-blob', { scale: 0, opacity: 0, duration: 1.4, stagger: .12, ease: 'elastic.out(1,.6)' }, '-=1')
        .from('.hero-media', { y: 120, opacity: 0, duration: 1.2 }, '-=1.2')

      // Gelembung warna bergerak ikut mouse
      const blobs = gsap.utils.toArray('.hero-blob').map((b, i) => ({
        x: gsap.quickTo(b, 'x', { duration: 1.2 + i * .3, ease: 'power3' }),
        y: gsap.quickTo(b, 'y', { duration: 1.2 + i * .3, ease: 'power3' }),
        f: (i + 1) * 18,
      }))
      const onMove = (e) => {
        const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5
        blobs.forEach((b) => { b.x(nx * b.f); b.y(ny * b.f) })
      }
      addEventListener('mousemove', onMove)

      // Foto beranda melebar penuh saat di-scroll
      const rt = gsap.timeline({
        scrollTrigger: { trigger: '.hero-media', start: 'top 75%', end: 'center center', scrub: 1 },
      })
      rt.fromTo('.hero-media-frame',
        { clipPath: 'inset(8% 14% 8% 14% round 40px)' },
        { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none' })
        .fromTo('.hero-media img', { scale: 1.25 }, { scale: 1, ease: 'none' }, 0)
        .from('.hero-media-caption > *', { y: 40, opacity: 0, stagger: .1 }, .55)

      // Angka statistik menghitung naik
      gsap.utils.toArray('.stat-num').forEach((el) => {
        const end = +el.dataset.value, o = { v: 0 }
        el.textContent = '0'
        gsap.to(o, {
          v: end, duration: 2, ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          onUpdate: () => { el.textContent = Math.round(o.v) },
        })
      })

      // Manifesto: kata menyala satu per satu mengikuti scroll
      const words = SplitText.create('.manifesto-text', { type: 'words', wordsClass: 'mw' })
      gsap.fromTo(words.words, { opacity: .14 }, {
        opacity: 1, stagger: .05, ease: 'none',
        scrollTrigger: { trigger: '.manifesto', start: 'top 70%', end: 'bottom 60%', scrub: true },
      })

      // Judul bagian: baris naik dari balik masker
      gsap.utils.toArray('.reveal-title').forEach((t) => {
        const s = SplitText.create(t, { type: 'lines', mask: 'lines' })
        gsap.from(s.lines, {
          yPercent: 110, duration: 1, stagger: .1, ease,
          scrollTrigger: { trigger: t, start: 'top 88%', once: true },
        })
      })

      // Elemen umum: muncul bergantian
      gsap.set('.fade-up', { opacity: 0, y: 50 })
      ScrollTrigger.batch('.fade-up', {
        start: 'top 90%', once: true,
        onEnter: (els) => gsap.to(els, { y: 0, opacity: 1, duration: 1, stagger: .1, ease, overwrite: true }),
      })

      // Pilar: kartu berputar masuk
      gsap.from('.pillar', {
        y: 100, rotate: (i) => (i % 2 ? 4 : -4), opacity: 0, duration: 1.1, stagger: .12, ease,
        scrollTrigger: { trigger: '.bento', start: 'top 80%', once: true },
      })

      // Tim: kartu muncul seperti gelombang
      gsap.from('.member', {
        y: 60, scale: .9, opacity: 0, duration: .9, ease,
        stagger: { each: .05, grid: 'auto', from: 'start' },
        scrollTrigger: { trigger: '.team-grid', start: 'top 80%', once: true },
      })

      // Ajakan kolaborasi: teks raksasa bergeser
      gsap.fromTo('.cta-big', { xPercent: 10 }, {
        xPercent: -25, ease: 'none',
        scrollTrigger: { trigger: '.cta', start: 'top bottom', end: 'bottom top', scrub: true },
      })
      gsap.fromTo('.footer-giant', { yPercent: 60 }, {
        yPercent: 0, ease: 'none',
        scrollTrigger: { trigger: 'footer', start: 'top bottom', end: 'bottom bottom', scrub: true },
      })

      // Tombol magnetis
      const cleanups = gsap.utils.toArray('.magnetic').map((btn) => {
        const x = gsap.quickTo(btn, 'x', { duration: .5, ease: 'power3' })
        const y = gsap.quickTo(btn, 'y', { duration: .5, ease: 'power3' })
        const move = (e) => {
          const r = btn.getBoundingClientRect()
          x((e.clientX - r.left - r.width / 2) * .35)
          y((e.clientY - r.top - r.height / 2) * .35)
        }
        const leave = () => { x(0); y(0) }
        btn.addEventListener('mousemove', move)
        btn.addEventListener('mouseleave', leave)
        return () => { btn.removeEventListener('mousemove', move); btn.removeEventListener('mouseleave', leave) }
      })

      return () => { removeEventListener('mousemove', onMove); cleanups.forEach((c) => c()) }
    })

    // Kegiatan: geser ke samping saat scroll (layar lebar)
    mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
      const track = root.current.querySelector('.h-track')
      const dist = () => track.scrollWidth - innerWidth + 80
      gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: {
          trigger: '.h-scroll', pin: true, start: 'top top', end: () => '+=' + dist(),
          scrub: 1, invalidateOnRefresh: true,
        },
      })
      gsap.to('.h-bar span', {
        scaleX: 1, ease: 'none',
        scrollTrigger: { trigger: '.h-scroll', start: 'top top', end: () => '+=' + dist(), scrub: true },
      })
    })

    const refresh = () => ScrollTrigger.refresh()
    addEventListener('load', refresh)
    return () => removeEventListener('load', refresh)
  }, { scope: root })

  return (
    <div ref={root}>
      <div className="curtain" aria-hidden="true"><img className="curtain-logo" src="/img/logo.png" alt="" /></div>
      <div className="progress" aria-hidden="true" />

      {/* NAVIGASI */}
      <header className={`nav ${menuOpen ? 'menu-open' : ''}`}>
        <a href="#beranda" className="nav-logo" onClick={(e) => go(e, 'beranda')}>
          <img src="/img/logo.png" alt="Demi Bumi Palu" />
        </a>
        <nav className="nav-links" aria-label="Menu utama">
          {NAV.map(([id, label]) => <a key={id} href={`#${id}`} onClick={(e) => go(e, id)}>{label}</a>)}
        </nav>
        <a href="#kontak" className="btn btn-amber nav-cta" onClick={(e) => go(e, 'kontak')}>Kolaborasi</a>
        <button className="burger" aria-label="Buka menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((v) => !v)}>
          <span /><span />
        </button>
      </header>
      <div className={`mobile-menu ${menuOpen ? 'open' : ''}`}>
        {[...NAV, ['kontak', 'Kontak']].map(([id, label]) => <a key={id} href={`#${id}`} onClick={(e) => go(e, id)}>{label}</a>)}
      </div>

      <main>
        {/* BERANDA */}
        <section className="hero" id="beranda">
          <div className="hero-blob b1" /><div className="hero-blob b2" /><div className="hero-blob b3" />
          <div className="container hero-inner">
            <div className="hero-top">
              <span className="pill">Mendukung Pembangunan Sulteng yang Berkelanjutan #SDGs</span>
            </div>
            <h1 className="hero-title" aria-label="Demi Bumi Palu">
              <span className="line">Demi</span>
              <span className="line accent">Bumi</span>
              <span className="line">Palu</span>
            </h1>
            <div className="hero-top hero-bottom">
              <p className="hero-lead">Organisasi pemuda yang menggerakkan edukasi dan kolaborasi untuk mempercepat pencapaian SDGs di Sulawesi Tengah, khususnya pilar lingkungan.</p>
              <div className="hero-actions">
                <a href="#kontak" className="btn btn-amber magnetic" onClick={(e) => go(e, 'kontak')}>Dukung kami <Icon name="arrow" size={18} /></a>
                <a href="#kegiatan" className="btn btn-line magnetic" onClick={(e) => go(e, 'kegiatan')}>Lihat kegiatan</a>
              </div>
            </div>
          </div>
          <div className="hero-media">
            <div className="hero-media-frame">
              <img src="/img/hero.jpg" alt="Anggota dan peserta kegiatan Demi Bumi Palu" />
              <div className="hero-media-caption">
                <span className="pill pill-dark">Dari Palu untuk Sulawesi Tengah</span>
                <p>Ruang bagi anak muda Sulawesi Tengah untuk tumbuh sebagai pemimpin yang sadar iklim.</p>
              </div>
            </div>
          </div>
        </section>

        <Marquee items={['Lingkungan', 'Pemuda', 'Riset', 'Edukasi', 'Kolaborasi', 'Aksi Iklim', '#SDGs', 'Sulawesi Tengah']} className="mq-amber" />

        {/* STATISTIK */}
        <section className="stats container">
          {stats.map((s) => (
            <div className="stat fade-up" key={s.label}>
              <div className="stat-value"><span className="stat-num" data-value={s.value}>{s.value}</span>{s.suffix}</div>
              <p>{s.label}</p>
            </div>
          ))}
        </section>

        {/* MANIFESTO */}
        <section className="manifesto container" id="tentang">
          <span className="eyebrow">Kenapa kami ada</span>
          <p className="manifesto-text">{manifesto}</p>
        </section>

        {/* TENTANG */}
        <section className="about container">
          <div className="about-photo fade-up"><img src="/img/tentang.jpg" alt="Edukasi SDGs bersama pelajar" loading="lazy" /></div>
          <div className="about-body">
            <span className="eyebrow">Tentang kami</span>
            <h2 className="reveal-title">Perubahan besar dimulai dari kebiasaan kecil</h2>
            <p className="fade-up">Demi Bumi Palu berangkat dari keresahan atas rendahnya kesadaran masyarakat terhadap isu sampah plastik, serta kenyataan bahwa target SDGs 2030 tinggal beberapa tahun lagi. Kegiatan kami dirancang secara lokal, kolaboratif, dan konsisten.</p>
            <div className="vm">
              <div className="vm-card fade-up">
                <h3>Visi</h3>
                <p>Mendorong pembangunan berkelanjutan di Sulawesi Tengah dengan menciptakan kesadaran dan aksi nyata masyarakat, khususnya di pilar lingkungan.</p>
              </div>
              <div className="vm-card dark fade-up">
                <h3>Misi</h3>
                <p>Membangun wadah interaksi dan kolaborasi lewat edukasi dan inovasi, serta memfasilitasi suara dan pelatihan bagi pemuda dan komunitas.</p>
              </div>
            </div>
          </div>
        </section>

        {/* PILAR */}
        <section className="section-dark" id="pilar">
          <div className="container">
            <div className="sec-head">
              <span className="eyebrow">Apa yang kami lakukan</span>
              <h2 className="reveal-title">Empat pilar kerja yang saling terhubung</h2>
            </div>
            <div className="bento">
              {pillars.map((p, i) => (
                <article className={`pillar p${i + 1}`} key={p.title}>
                  <div className="pillar-icon"><Icon name={p.icon} size={28} /></div>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </article>
              ))}
            </div>
            <div className="strategy fade-up">
              <span>Strategi penyebarluasan</span>
              <ol>
                <li><b>Kesadaran</b> bahwa hal kecil adalah bagian dari pembangunan berkelanjutan</li>
                <li><b>Tertarik</b> untuk bergerak dan mengubah gaya hidup</li>
                <li><b>Mengajak</b> orang lain ikut berkontribusi</li>
              </ol>
            </div>
          </div>
        </section>

        {/* KEGIATAN */}
        <section className="h-scroll" id="kegiatan">
          <div className="h-head container">
            <div>
              <span className="eyebrow">Dokumentasi kegiatan</span>
              <h2 className="reveal-title">Jejak aksi kami</h2>
            </div>
            <div className="h-bar" aria-hidden="true"><span /></div>
          </div>
          <div className="h-track">
            {activities.map((a) => (
              <article className="act-card" key={a.title}>
                <div className="act-img"><img src={a.img} alt={a.title} loading="lazy" /><span className="tag">{a.tag}</span></div>
                <div className="act-body">
                  <span className="act-meta">{a.date} · {a.place}</span>
                  <h3>{a.title}</h3>
                  <p>{a.text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="container others">
          <h3 className="fade-up">Kegiatan lainnya</h3>
          <ul>
            {otherActivities.map(([when, what]) => (
              <li className="fade-up" key={what}><b>{when}</b><span>{what}</span></li>
            ))}
          </ul>
        </section>

        {/* GALERI */}
        <section className="gallery" aria-label="Galeri foto kegiatan">
          <div className="g-row"><div className="g-track">{[...gallery.slice(0, 6), ...gallery.slice(0, 6)].map((g, i) => <img key={i} src={g} alt="" loading="lazy" />)}</div></div>
          <div className="g-row"><div className="g-track rev">{[...gallery.slice(6), ...gallery.slice(6)].map((g, i) => <img key={i} src={g} alt="" loading="lazy" />)}</div></div>
        </section>

        {/* TIM */}
        <section className="container team" id="tim">
          <div className="sec-head">
            <span className="eyebrow">Orang-orang di balik gerakan</span>
            <h2 className="reveal-title">Tim kami</h2>
          </div>
          <div className="team-grid">
            {team.map((m) => (
              <figure className="member" key={m.name}>
                <div className="member-img"><img src={m.img} alt={`Foto ${m.name}`} loading="lazy" /></div>
                <figcaption><b>{m.name}</b><span>{m.role}</span></figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* PROGRAM INTERNAL */}
        <section className="section-dark programs">
          <div className="container">
            <div className="sec-head">
              <span className="eyebrow">Pengembangan kapasitas</span>
              <h2 className="reveal-title">Menyiapkan pemimpin muda yang sadar iklim</h2>
            </div>
            <div className="prog-grid">
              {programs.map(([t, d]) => (
                <div className="prog fade-up" key={t}><b>{t}</b><span>{d}</span></div>
              ))}
            </div>
          </div>
        </section>

        {/* KOLABORASI */}
        <section className="collab" id="kolaborasi">
          <div className="container sec-head">
            <span className="eyebrow">Jejaring kami</span>
            <h2 className="reveal-title">Komunitas, mitra &amp; penghargaan</h2>
          </div>
          <Marquee items={communities} className="mq-light" />
          <Marquee items={partners} className="mq-outline" reverse />
          <div className="container awards">
            {awards.map((a) => (
              <div className="award fade-up" key={a.title}>
                <div className="award-icon"><Icon name="medal" /></div>
                <div><b>{a.title}</b><span>{a.text}</span></div>
              </div>
            ))}
          </div>
        </section>

        {/* AJAKAN */}
        <section className="cta">
          <div className="cta-big" aria-hidden="true">Mari berkolaborasi · Mari berkolaborasi ·</div>
          <div className="container cta-inner">
            <h2 className="reveal-title">Punya ide kegiatan atau ingin bermitra?</h2>
            <a href={contact.whatsapp} target="_blank" rel="noreferrer" className="btn btn-amber btn-xl magnetic">Hubungi via WhatsApp <Icon name="arrow" size={20} /></a>
          </div>
        </section>

        {/* KONTAK */}
        <section className="container contact" id="kontak">
          <div>
            <span className="eyebrow">Hubungi kami</span>
            <h2 className="reveal-title">Mari bergerak bersama</h2>
            <ul className="contact-list">
              <li className="fade-up"><span className="ci"><Icon name="pin" size={20} /></span><div><b>Alamat</b><span>{contact.address}</span></div></li>
              <li className="fade-up"><span className="ci"><Icon name="chat" size={20} /></span><div><b>WhatsApp</b><a href={contact.whatsapp} target="_blank" rel="noreferrer">{contact.whatsappLabel}</a></div></li>
              <li className="fade-up"><span className="ci"><Icon name="mail" size={20} /></span><div><b>Email</b><a href={`mailto:${contact.email}`}>{contact.email}</a></div></li>
              <li className="fade-up"><span className="ci"><Icon name="insta" size={20} /></span><div><b>Instagram</b><a href={contact.instagram} target="_blank" rel="noreferrer">{contact.instagramHandle}</a></div></li>
              {contact.linkedin && <li className="fade-up"><span className="ci"><Icon name="link" size={20} /></span><div><b>LinkedIn</b><a href={contact.linkedin} target="_blank" rel="noreferrer">Demi Bumi Palu</a></div></li>}
            </ul>
          </div>
          <form className="form fade-up" onSubmit={(e) => {
            e.preventDefault()
            const f = new FormData(e.currentTarget)
            const body = `Halo Demi Bumi Palu, saya ${f.get('nama')} (${f.get('email')}).\n\n${f.get('pesan')}`
            window.open(`${contact.whatsapp}?text=${encodeURIComponent(body)}`, '_blank', 'noopener')
            setSent(true)
          }}>
            <label>Nama<input name="nama" required placeholder="Nama lengkap" /></label>
            <label>Email<input name="email" type="email" required placeholder="nama@email.com" /></label>
            <label>Pesan<textarea name="pesan" required placeholder="Ceritakan ide atau rencana kerja sama Anda" /></label>
            <button className="btn btn-coral magnetic" type="submit">Kirim lewat WhatsApp <Icon name="arrow" size={18} /></button>
            {sent && <p className="form-note">WhatsApp sudah dibuka dengan pesan Anda. Tinggal tekan kirim di sana.</p>}
          </form>
        </section>
      </main>

      <footer>
        <div className="container foot-grid">
          <div>
            <img src="/img/logo.png" alt="Demi Bumi Palu" className="foot-logo" />
            <p>Organisasi pemuda untuk pembangunan berkelanjutan di Sulawesi Tengah.</p>
          </div>
          <div>
            <b>Navigasi</b>
            {NAV.map(([id, label]) => <a key={id} href={`#${id}`} onClick={(e) => go(e, id)}>{label}</a>)}
          </div>
          <div>
            <b>Ikuti kami</b>
            <a href={contact.instagram} target="_blank" rel="noreferrer">Instagram</a>
            <a href={contact.whatsapp} target="_blank" rel="noreferrer">WhatsApp</a>
            <a href={`mailto:${contact.email}`}>{contact.email}</a>
          </div>
        </div>
        <div className="footer-giant" aria-hidden="true">Demi Bumi Palu</div>
        <div className="container copy">© {new Date().getFullYear()} Demi Bumi Palu. Hak cipta dilindungi.</div>
      </footer>
    </div>
  )
}

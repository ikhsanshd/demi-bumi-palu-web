import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import {
  site, pillars, activities, otherActivities, gallery, team,
  communities, partners, awards, programs, news, formatDate,
} from './content.js'
import { Icon, Link, Marquee } from './ui.jsx'

let introPlayed = false

export default function Home({ go }) {
  const root = useRef(null)
  const [sent, setSent] = useState(false)
  const { hero = {}, about = {}, contact = {}, cta = {} } = site
  const g1 = gallery.slice(0, Math.ceil(gallery.length / 2))
  const g2 = gallery.slice(Math.ceil(gallery.length / 2))
  const latest = news.slice(0, 3)

  useEffect(() => { document.title = 'Demi Bumi Palu — Mendukung Pembangunan Sulteng yang Berkelanjutan' }, [])

  useGSAP(() => {
    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ease = 'power4.out'

      // Tirai pembuka (hanya sekali per kunjungan)
      const intro = gsap.timeline({ defaults: { ease } })
      const withCurtain = !introPlayed
      if (withCurtain) {
        intro
          .from('.curtain-logo', { opacity: 0, scale: .8, duration: .6 })
          .to('.curtain-logo', { opacity: 0, y: -30, duration: .4, delay: .25 })
          .to('.curtain', { yPercent: -100, duration: 1, ease: 'expo.inOut' }, '-=.15')
          .set('.curtain', { display: 'none' })
          .call(() => { introPlayed = true })
      } else {
        gsap.set('.curtain', { display: 'none' })
      }

      // Judul beranda huruf demi huruf
      const split = SplitText.create('.hero-title .line', { type: 'chars', mask: 'chars' })
      intro
        .from(split.chars, { yPercent: 120, duration: 1.1, stagger: .035 }, withCurtain ? '-=.55' : 0)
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
        const end = +el.dataset.value || 0, o = { v: 0 }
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

      gsap.from('.pillar', {
        y: 100, rotate: (i) => (i % 2 ? 4 : -4), opacity: 0, duration: 1.1, stagger: .12, ease,
        scrollTrigger: { trigger: '.bento', start: 'top 80%', once: true },
      })

      gsap.from('.news-card', {
        y: 80, opacity: 0, duration: 1, stagger: .12, ease,
        scrollTrigger: { trigger: '.news-grid', start: 'top 85%', once: true },
      })

      gsap.from('.member', {
        y: 60, scale: .9, opacity: 0, duration: .9, ease,
        stagger: { each: .05, grid: 'auto', from: 'start' },
        scrollTrigger: { trigger: '.team-grid', start: 'top 80%', once: true },
      })

      gsap.fromTo('.cta-big', { xPercent: 10 }, {
        xPercent: -25, ease: 'none',
        scrollTrigger: { trigger: '.cta', start: 'top bottom', end: 'bottom top', scrub: true },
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
      const dist = () => Math.max(0, track.scrollWidth - innerWidth + 80)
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

      {/* BERANDA */}
      <section className="hero" id="beranda">
        <div className="hero-blob b1" /><div className="hero-blob b2" /><div className="hero-blob b3" />
        <div className="container hero-inner">
          <div className="hero-top">
            {hero.tagline && <span className="pill">{hero.tagline}</span>}
          </div>
          <h1 className="hero-title" aria-label="Demi Bumi Palu">
            <span className="line">Demi</span>
            <span className="line accent">Bumi</span>
            <span className="line">Palu</span>
          </h1>
          <div className="hero-top hero-bottom">
            <p className="hero-lead">{hero.lead}</p>
            <div className="hero-actions">
              <a href="/#kontak" className="btn btn-amber magnetic" onClick={(e) => go(e, 'kontak')}>Dukung kami <Icon name="arrow" size={18} /></a>
              <a href="/#kegiatan" className="btn btn-line magnetic" onClick={(e) => go(e, 'kegiatan')}>Lihat kegiatan</a>
            </div>
          </div>
        </div>
        <div className="hero-media">
          <div className="hero-media-frame">
            <img src={hero.image || '/img/hero.jpg'} alt="Anggota dan peserta kegiatan Demi Bumi Palu" />
            <div className="hero-media-caption">
              {hero.caption_label && <span className="pill pill-dark">{hero.caption_label}</span>}
              {hero.caption && <p>{hero.caption}</p>}
            </div>
          </div>
        </div>
      </section>

      <Marquee items={site.marquee} className="mq-amber" />

      {/* STATISTIK */}
      {site.stats?.length > 0 && (
        <section className="stats container">
          {site.stats.map((s, i) => (
            <div className="stat fade-up" key={i}>
              <div className="stat-value"><span className="stat-num" data-value={s.value}>{s.value}</span>{s.suffix}</div>
              <p>{s.label}</p>
            </div>
          ))}
        </section>
      )}

      {/* MANIFESTO */}
      <section className="manifesto container" id="tentang">
        <span className="eyebrow">Kenapa kami ada</span>
        <p className="manifesto-text">{site.manifesto}</p>
      </section>

      {/* TENTANG */}
      <section className="about container">
        <div className="about-photo fade-up"><img src={about.image || '/img/tentang.jpg'} alt="Kegiatan Demi Bumi Palu" loading="lazy" /></div>
        <div className="about-body">
          <span className="eyebrow">Tentang kami</span>
          <h2 className="reveal-title">{about.title}</h2>
          <p className="fade-up">{about.body}</p>
          <div className="vm">
            <div className="vm-card fade-up"><h3>Visi</h3><p>{about.visi}</p></div>
            <div className="vm-card dark fade-up"><h3>Misi</h3><p>{about.misi}</p></div>
          </div>
        </div>
      </section>

      {/* PILAR */}
      <section className="section-dark" id="pilar">
        <div className="container">
          <div className="sec-head">
            <span className="eyebrow">Apa yang kami lakukan</span>
            <h2 className="reveal-title">Pilar kerja yang saling terhubung</h2>
          </div>
          <div className="bento">
            {pillars.map((p, i) => (
              <article className={`pillar p${(i % 4) + 1}`} key={i}>
                <div className="pillar-icon"><Icon name={p.icon} size={28} /></div>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </article>
            ))}
          </div>
          {site.strategy?.length > 0 && (
            <div className="strategy fade-up">
              <span>Strategi penyebarluasan</span>
              <ol>{site.strategy.map((s, i) => <li key={i}><b>{s.title}</b>{s.text}</li>)}</ol>
            </div>
          )}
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
          {activities.map((a, i) => (
            <article className="act-card" key={i}>
              <div className="act-img">{a.img && <img src={a.img} alt={a.title} loading="lazy" />}{a.tag && <span className="tag">{a.tag}</span>}</div>
              <div className="act-body">
                <span className="act-meta">{[a.date, a.place].filter(Boolean).join(' · ')}</span>
                <h3>{a.title}</h3>
                <p>{a.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {otherActivities.length > 0 && (
        <section className="container others">
          <h3 className="fade-up">Kegiatan lainnya</h3>
          <ul>{otherActivities.map((o, i) => <li className="fade-up" key={i}><b>{o.when}</b><span>{o.text}</span></li>)}</ul>
        </section>
      )}

      {/* BERITA TERBARU */}
      {latest.length > 0 && (
        <section className="container news-home" id="berita">
          <div className="news-head">
            <div>
              <span className="eyebrow">Kabar terbaru</span>
              <h2 className="reveal-title">Berita &amp; artikel</h2>
            </div>
            <Link to="/berita" className="btn btn-outline">Semua berita <Icon name="arrow" size={18} /></Link>
          </div>
          <div className="news-grid">
            {latest.map((n, i) => <NewsCard key={n.slug} n={n} big={i === 0} />)}
          </div>
        </section>
      )}

      {/* GALERI */}
      {gallery.length > 0 && (
        <section className="gallery" aria-label="Galeri foto kegiatan">
          <div className="g-row"><div className="g-track">{[...g1, ...g1].map((g, i) => <img key={i} src={g.image} alt={g.caption || ''} loading="lazy" />)}</div></div>
          {g2.length > 0 && <div className="g-row"><div className="g-track rev">{[...g2, ...g2].map((g, i) => <img key={i} src={g.image} alt={g.caption || ''} loading="lazy" />)}</div></div>}
        </section>
      )}

      {/* TIM */}
      <section className="container team" id="tim">
        <div className="sec-head">
          <span className="eyebrow">Orang-orang di balik gerakan</span>
          <h2 className="reveal-title">Tim kami</h2>
        </div>
        <div className="team-grid">
          {team.map((m, i) => (
            <figure className="member" key={i}>
              <div className="member-img">{m.img && <img src={m.img} alt={`Foto ${m.name}`} loading="lazy" />}</div>
              <figcaption><b>{m.name}</b><span>{m.role}</span></figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* PROGRAM INTERNAL */}
      {programs.length > 0 && (
        <section className="section-dark programs">
          <div className="container">
            <div className="sec-head">
              <span className="eyebrow">Pengembangan kapasitas</span>
              <h2 className="reveal-title">Menyiapkan pemimpin muda yang sadar iklim</h2>
            </div>
            <div className="prog-grid">
              {programs.map((p, i) => <div className="prog fade-up" key={i}><b>{p.title}</b><span>{p.text}</span></div>)}
            </div>
          </div>
        </section>
      )}

      {/* KOLABORASI */}
      <section className="collab" id="kolaborasi">
        <div className="container sec-head">
          <span className="eyebrow">Jejaring kami</span>
          <h2 className="reveal-title">Komunitas, mitra &amp; penghargaan</h2>
        </div>
        <Marquee items={communities} className="mq-light" />
        <Marquee items={partners} className="mq-outline" reverse />
        {awards.length > 0 && (
          <div className="container awards">
            {awards.map((a, i) => (
              <div className="award fade-up" key={i}>
                <div className="award-icon"><Icon name="medal" /></div>
                <div><b>{a.title}</b><span>{a.text}</span></div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* AJAKAN */}
      <section className="cta">
        <div className="cta-big" aria-hidden="true">Mari berkolaborasi · Mari berkolaborasi ·</div>
        <div className="container cta-inner">
          <h2 className="reveal-title">{cta.title}</h2>
          {contact.whatsapp && <a href={contact.whatsapp} target="_blank" rel="noreferrer" className="btn btn-amber btn-xl magnetic">{cta.button || 'Hubungi kami'} <Icon name="arrow" size={20} /></a>}
        </div>
      </section>

      {/* KONTAK */}
      <section className="container contact" id="kontak">
        <div>
          <span className="eyebrow">Hubungi kami</span>
          <h2 className="reveal-title">Mari bergerak bersama</h2>
          <ul className="contact-list">
            {contact.address && <li className="fade-up"><span className="ci"><Icon name="pin" size={20} /></span><div><b>Alamat</b><span>{contact.address}</span></div></li>}
            {contact.whatsapp && <li className="fade-up"><span className="ci"><Icon name="chat" size={20} /></span><div><b>WhatsApp</b><a href={contact.whatsapp} target="_blank" rel="noreferrer">{contact.whatsappLabel}</a></div></li>}
            {contact.email && <li className="fade-up"><span className="ci"><Icon name="mail" size={20} /></span><div><b>Email</b><a href={`mailto:${contact.email}`}>{contact.email}</a></div></li>}
            {contact.instagram && <li className="fade-up"><span className="ci"><Icon name="insta" size={20} /></span><div><b>Instagram</b><a href={contact.instagram} target="_blank" rel="noreferrer">{contact.instagramHandle}</a></div></li>}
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
    </div>
  )
}

export function NewsCard({ n, big = false }) {
  return (
    <Link to={`/berita/${n.slug}`} className={`news-card ${big ? 'big' : ''}`}>
      <div className="news-img">
        {n.cover ? <img src={n.cover} alt="" loading="lazy" /> : <div className="news-img-empty" />}
        <span className="tag">{n.category}</span>
      </div>
      <div className="news-body">
        <span className="act-meta">{formatDate(n.date)}</span>
        <h3>{n.title}</h3>
        {n.excerpt && <p>{n.excerpt}</p>}
        <span className="read-more">Baca selengkapnya <Icon name="arrow" size={16} /></span>
      </div>
    </Link>
  )
}

// Login admin.
// - Username + password: daftar akun di env ADMIN_USERS, lalu website memakai
//   token GitHub khusus (env GITHUB_REPO_TOKEN) untuk menyimpan perubahan.
// - Akun GitHub (opsional): /api/auth?via=github, butuh GITHUB_CLIENT_ID + GITHUB_CLIENT_SECRET.
import { randomBytes } from 'node:crypto'
import { originOf, readCookie, esc, handshakePage, checkPassword, readForm } from './_shared.js'

const failures = new Map() // ip -> { n, until }
const MAX_TRIES = 5
const LOCK_MS = 15 * 60 * 1000

function formPage({ csrf, error = '', username = '', github = false }) {
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Masuk admin — Demi Bumi Palu</title>
<style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#062538;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#0d2233;padding:20px}
.card{background:#fff;border-radius:24px;padding:34px 30px;width:100%;max-width:380px;box-shadow:0 30px 80px -30px rgba(0,0,0,.6)}
img{width:120px;display:block;margin:0 auto 18px}h1{font-size:22px;text-align:center;margin:0 0 6px}
.sub{text-align:center;color:#5b6b78;font-size:14px;margin:0 0 24px}
label{display:block;font-weight:600;font-size:14px;margin-bottom:14px}
input{display:block;width:100%;margin-top:6px;padding:13px 14px;border:1.5px solid #d6dde3;border-radius:12px;font:inherit;font-size:16px}
input:focus{outline:none;border-color:#0b4569;box-shadow:0 0 0 3px rgba(11,69,105,.15)}
button{width:100%;padding:14px;border:0;border-radius:999px;background:#fdbb5c;color:#062538;font:inherit;font-weight:700;font-size:16px;cursor:pointer;margin-top:6px}
button:hover{background:#f5a93a}.err{background:#fde8e4;color:#b13a27;border-radius:12px;padding:10px 14px;font-size:14px;margin-bottom:16px}
.or{display:flex;align-items:center;gap:12px;color:#8a97a1;font-size:13px;margin:20px 0 14px}.or::before,.or::after{content:"";flex:1;height:1px;background:#e3e8ec}
.gh{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;padding:13px;border-radius:999px;border:1.5px solid #d6dde3;color:#0d2233;text-decoration:none;font-weight:600;font-size:15px}.gh:hover{background:#0d2233;color:#fff;border-color:#0d2233}
</style></head><body>
<form class="card" method="post" action="/api/auth" autocomplete="on">
  <img src="/img/logo.png" alt="Demi Bumi Palu">
  <h1>Masuk panel admin</h1>
  <p class="sub">Gunakan username dan password yang diberikan pengelola website.</p>
  ${error ? `<div class="err" role="alert">${esc(error)}</div>` : ''}
  <input type="hidden" name="csrf" value="${esc(csrf)}">
  <label>Username<input name="username" autocomplete="username" required autofocus value="${esc(username)}"></label>
  <label>Password<input name="password" type="password" autocomplete="current-password" required></label>
  <button type="submit">Masuk</button>
  ${github ? '<div class="or">atau</div><a class="gh" href="/api/auth?via=github"><svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38v-1.33c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.06-.49.06-.49.8.06 1.23.83 1.23.83.72 1.22 1.87.87 2.33.66.07-.52.28-.87.5-1.07-1.78-.2-3.65-.89-3.65-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/></svg>Masuk dengan akun GitHub</a>' : ''}
</form></body></html>`
}

function sendHtml(res, html, status = 200, cookie) {
  res.statusCode = status
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Frame-Options', 'DENY')
  if (cookie) res.setHeader('Set-Cookie', cookie)
  res.end(html)
}

const csrfCookie = (v) => `dbp_csrf=${v}; Path=/api/auth; HttpOnly; Secure; SameSite=Strict; Max-Age=1800`

export default async function handler(req, res) {
  const origin = originOf(req)
  const url = new URL(req.url, origin)
  const hasGithub = Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET)

  // --- Login lewat akun GitHub ---
  if (req.method === 'GET' && url.searchParams.get('via') === 'github') {
    if (!hasGithub) return sendHtml(res, '<p>Login GitHub belum diatur.</p>', 500)
    const state = randomBytes(16).toString('hex')
    const params = new URLSearchParams({
      client_id: process.env.GITHUB_CLIENT_ID,
      redirect_uri: `${origin}/api/callback`,
      scope: 'public_repo,user',
      state,
    })
    res.setHeader('Set-Cookie', `dbp_oauth_state=${state}; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=600`)
    res.statusCode = 302
    res.setHeader('Location', `https://github.com/login/oauth/authorize?${params}`)
    return res.end()
  }

  // --- Tampilkan formulir ---
  if (req.method !== 'POST') {
    const csrf = randomBytes(16).toString('hex')
    return sendHtml(res, formPage({ csrf, github: hasGithub }), 200, csrfCookie(csrf))
  }

  // --- Proses username + password ---
  const form = await readForm(req)
  const username = String(form.username || '').slice(0, 100)
  const newCsrf = randomBytes(16).toString('hex')
  const again = (error, status = 401) =>
    sendHtml(res, formPage({ csrf: newCsrf, error, username, github: hasGithub }), status, csrfCookie(newCsrf))

  const sentOrigin = req.headers.origin
  if ((sentOrigin && sentOrigin !== origin) || !form.csrf || form.csrf !== readCookie(req, 'dbp_csrf')) {
    return again('Sesi formulir kedaluwarsa. Silakan coba lagi.', 400)
  }

  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim()
  const f = failures.get(ip)
  if (f && f.until > Date.now()) return again('Terlalu banyak percobaan gagal. Tunggu 15 menit lalu coba lagi.', 429)

  if (!process.env.ADMIN_USERS || !process.env.GITHUB_REPO_TOKEN) {
    return again('Login username belum diatur oleh pengelola website (ADMIN_USERS / GITHUB_REPO_TOKEN).', 500)
  }

  if (!checkPassword(username, form.password || '')) {
    const now = Date.now()
    // Hitungan gagal di-reset jika kunci sudah lewat atau percobaan pertama sudah lebih dari 15 menit lalu
    const fresh = !f || (f.until && f.until <= now) || now - f.first > LOCK_MS
    const n = (fresh ? 0 : f.n) + 1
    failures.set(ip, { n, first: fresh ? now : f.first, until: n >= MAX_TRIES ? now + LOCK_MS : 0 })
    await new Promise((r) => setTimeout(r, 700))
    return again('Username atau password salah.')
  }

  failures.delete(ip)
  res.setHeader('Set-Cookie', 'dbp_csrf=; Path=/api/auth; HttpOnly; Secure; SameSite=Strict; Max-Age=0')
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(handshakePage('success', { token: process.env.GITHUB_REPO_TOKEN, provider: 'github' }, origin))
}

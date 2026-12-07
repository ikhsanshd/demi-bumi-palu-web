// Fungsi bersama untuk login admin (file berawalan "_" tidak menjadi alamat API di Vercel).
import { pbkdf2Sync, timingSafeEqual } from 'node:crypto'

export const PBKDF2_ITER = 210000

export const originOf = (req) => `https://${req.headers['x-forwarded-host'] || req.headers.host}`

export function readCookie(req, name) {
  const m = (req.headers.cookie || '').match(new RegExp('(?:^|;\\s*)' + name + '=([^;]+)'))
  return m ? decodeURIComponent(m[1]) : ''
}

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

// Halaman yang mengirim hasil login ke jendela /admin (protokol Decap/Sveltia).
export function handshakePage(status, payload, origin) {
  const ok = status === 'success'
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Login admin</title>
<style>body{font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;background:#062538;color:#fff}p{max-width:340px;text-align:center;line-height:1.6}</style></head>
<body><p>${ok ? 'Login berhasil, jendela ini akan tertutup…' : esc(payload.error || 'Login gagal.') + '<br>Silakan tutup jendela ini dan coba lagi.'}</p>
<script>
(function () {
  var origin = ${JSON.stringify(origin)};
  var msg = 'authorization:github:${ok ? 'success' : 'error'}:' + ${JSON.stringify(JSON.stringify(payload))};
  if (!window.opener) { document.body.innerHTML = '<p>Buka login dari halaman /admin.</p>'; return; }
  function receive(e) {
    if (e.origin !== origin) return;
    window.removeEventListener('message', receive);
    window.opener.postMessage(msg, origin);
    ${ok ? "setTimeout(function () { window.close(); }, 400);" : ''}
  }
  window.addEventListener('message', receive);
  window.opener.postMessage('authorizing:github', origin);
})();
</script></body></html>`
}

// ADMIN_USERS berisi baris "username:salt:hash" (dipisah koma atau baris baru),
// dibuat di halaman /admin/buat-akun.html (PBKDF2-SHA256, 210.000 putaran).
export function checkPassword(username, password) {
  const entries = (process.env.ADMIN_USERS || '').split(/[\s,]+/).filter(Boolean)
  let ok = false
  for (const entry of entries) {
    const [user, salt, hash] = entry.split(':')
    if (!user || !salt || !hash) continue
    const expected = Buffer.from(hash, 'hex')
    if (!expected.length) continue
    const actual = pbkdf2Sync(String(password), Buffer.from(salt, 'hex'), PBKDF2_ITER, expected.length, 'sha256')
    // Bandingkan semua entri dengan waktu tetap supaya tidak bisa ditebak dari lama respons
    if (timingSafeEqual(actual, expected) && user.toLowerCase() === String(username).trim().toLowerCase()) ok = true
  }
  return ok
}

export async function readForm(req) {
  if (req.body && typeof req.body === 'object') return req.body
  let raw = typeof req.body === 'string' ? req.body : ''
  if (!raw) {
    for await (const chunk of req) raw += chunk
  }
  return Object.fromEntries(new URLSearchParams(raw))
}

// Langkah 2 login admin: tukar kode GitHub menjadi token, lalu kirim ke jendela /admin.
const page = (status, payload, origin) => `<!doctype html><html><body><p>${status === 'success' ? 'Login berhasil, jendela ini akan tertutup…' : 'Login gagal. Silakan tutup jendela ini dan coba lagi.'}</p>
<script>
(function () {
  var origin = ${JSON.stringify(origin)};
  var msg = 'authorization:github:${status}:' + ${JSON.stringify(JSON.stringify(payload))};
  function receive(e) {
    if (e.origin !== origin) return;
    window.removeEventListener('message', receive);
    window.opener.postMessage(msg, origin);
    setTimeout(function () { window.close(); }, 400);
  }
  if (!window.opener) { document.body.innerHTML = '<p>Buka login dari halaman /admin.</p>'; return; }
  window.addEventListener('message', receive);
  window.opener.postMessage('authorizing:github', origin);
})();
</script></body></html>`

function readCookie(req, name) {
  const m = (req.headers.cookie || '').match(new RegExp('(?:^|;\s*)' + name + '=([^;]+)'))
  return m ? m[1] : ''
}

export default async function handler(req, res) {
  const host = req.headers['x-forwarded-host'] || req.headers.host
  const origin = `https://${host}`
  const url = new URL(req.url, origin)
  const code = url.searchParams.get('code')
  const state = url.searchParams.get('state')
  const send = (status, payload) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    res.setHeader('Set-Cookie', 'dbp_oauth_state=; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=0')
    res.setHeader('Cache-Control', 'no-store')
    res.end(page(status, payload, origin))
  }

  if (!code || !state || state !== readCookie(req, 'dbp_oauth_state')) {
    return send('error', { error: 'Permintaan login tidak valid atau sudah kedaluwarsa.' })
  }

  try {
    const r = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: `${origin}/api/callback`,
      }),
    })
    const data = await r.json()
    if (!data.access_token) return send('error', { error: data.error_description || 'Gagal mendapatkan token.' })
    return send('success', { token: data.access_token, provider: 'github' })
  } catch {
    return send('error', { error: 'Tidak bisa menghubungi GitHub.' })
  }
}

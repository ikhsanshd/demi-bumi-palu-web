// Langkah 2 login dengan akun GitHub: tukar kode GitHub menjadi token, lalu kirim ke jendela /admin.
import { originOf, readCookie, handshakePage } from './_shared.js'

export default async function handler(req, res) {
  const origin = originOf(req)
  const url = new URL(req.url, origin)
  const code = url.searchParams.get('code')
  const state = url.searchParams.get('state')
  const send = (status, payload) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    res.setHeader('Set-Cookie', 'dbp_oauth_state=; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=0')
    res.setHeader('Cache-Control', 'no-store')
    res.end(handshakePage(status, payload, origin))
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

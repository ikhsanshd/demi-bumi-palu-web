// Langkah 1 login admin: arahkan ke halaman izin GitHub.
// Butuh env di Vercel: GITHUB_CLIENT_ID dan GITHUB_CLIENT_SECRET (dari GitHub OAuth App).
import { randomBytes } from 'node:crypto'

export default function handler(req, res) {
  const clientId = process.env.GITHUB_CLIENT_ID
  if (!clientId) {
    res.statusCode = 500
    res.setHeader('Content-Type', 'text/plain; charset=utf-8')
    return res.end('GITHUB_CLIENT_ID belum diatur di Vercel.')
  }
  const host = req.headers['x-forwarded-host'] || req.headers.host
  const state = randomBytes(16).toString('hex')
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: `https://${host}/api/callback`,
    scope: 'public_repo,user',
    state,
  })
  res.setHeader('Set-Cookie', `dbp_oauth_state=${state}; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=600`)
  res.statusCode = 302
  res.setHeader('Location', `https://github.com/login/oauth/authorize?${params}`)
  res.end()
}

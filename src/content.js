// Memuat isi website dari folder /content.
// File-file di sana diedit lewat panel admin (/admin), lalu website dibangun ulang otomatis oleh Vercel.
import { parse as parseYaml } from 'yaml'
import site from '../content/site.json'
import pillarsFile from '../content/pillars.json'
import activitiesFile from '../content/activities.json'
import galleryFile from '../content/gallery.json'
import teamFile from '../content/team.json'
import collabFile from '../content/collab.json'
import programsFile from '../content/programs.json'

export { site }
export const pillars = pillarsFile.items ?? []
export const activities = activitiesFile.items ?? []
export const otherActivities = activitiesFile.others ?? []
export const gallery = (galleryFile.images ?? []).filter((g) => g && g.image)
export const team = teamFile.members ?? []
export const communities = collabFile.communities ?? []
export const partners = collabFile.partners ?? []
export const awards = collabFile.awards ?? []
export const programs = programsFile.items ?? []

// ---- Berita (Markdown dengan frontmatter) ----
const raw = import.meta.glob('../content/berita/*.md', { query: '?raw', import: 'default', eager: true })

function splitFrontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
  if (!m) return { data: {}, body: text }
  let data = {}
  try { data = parseYaml(m[1]) || {} } catch { data = {} }
  return { data, body: m[2] }
}

// "2024-02-04" atau "2024-02-04T00:00:00.000Z" -> Date lokal (tanpa geser zona waktu)
export function toDate(value) {
  if (!value) return null
  const s = String(value).slice(0, 10)
  const [y, mo, d] = s.split('-').map(Number)
  if (!y || !mo || !d) return null
  return new Date(y, mo - 1, d)
}

export function formatDate(value) {
  const d = toDate(value)
  return d ? d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : ''
}

export const news = Object.entries(raw)
  .map(([path, text]) => {
    const slug = path.split('/').pop().replace(/\.md$/, '')
    const { data, body } = splitFrontmatter(text)
    return {
      slug,
      title: data.title || slug,
      date: data.date || '',
      category: data.category || 'Berita',
      cover: data.cover || '',
      excerpt: data.excerpt || '',
      author: data.author || 'Demi Bumi Palu',
      draft: data.draft === true,
      body,
    }
  })
  .filter((n) => !n.draft)
  .sort((a, b) => (toDate(b.date)?.getTime() || 0) - (toDate(a.date)?.getTime() || 0))

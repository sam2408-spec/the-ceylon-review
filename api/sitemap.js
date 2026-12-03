// GET /sitemap.xml (and /news-sitemap.xml) — built from the code's article list plus the cloud database.
import { articles as CODE } from './_data.js';
import { SITE, esc, isoDate, absolute } from './_render.js';

const cfg = {
  projectId: 'gen-lang-client-0240728514',
  firestoreDatabaseId: 'ai-studio-theceylonreview-8f6bff53-af7a-4544-86a1-73cbef1af2f1',
  apiKey: 'AIzaSyAQa2UZ3VCtUEe7CYx1vtWt6XFgRRLb9cM',
};
const REMOVED = new Set(['art-sovereign-debt-default', 'art-galle-face-precedents', 'art-surveillance-shadows']);

async function cloudArticles() {
  const out = [];
  let token = '';
  try {
    for (let i = 0; i < 5; i++) {
      const url = `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/${cfg.firestoreDatabaseId}/documents/articles?pageSize=100&key=${cfg.apiKey}` + (token ? `&pageToken=${encodeURIComponent(token)}` : '');
      const r = await fetch(url, { signal: AbortSignal.timeout(6000) });
      if (!r.ok) break;
      const j = await r.json();
      for (const d of j.documents || []) {
        const f = d.fields || {};
        const s = (k) => (f[k] && f[k].stringValue) || '';
        out.push({ id: d.name.split('/').pop(), title: s('title'), publishedAt: s('publishedAt') });
      }
      token = j.nextPageToken || '';
      if (!token) break;
    }
  } catch { /* the code's own list is enough */ }
  return out;
}

export default async function handler(req, res) {
  const news = /news/.test(String(req.query.type || '')) || /news-sitemap/.test(req.url || '');
  const map = new Map();
  for (const a of await cloudArticles()) if (a.title) map.set(a.id, a);
  for (const a of CODE) map.set(a.id, { ...map.get(a.id), ...a });
  const list = [...map.values()].filter((a) => !REMOVED.has(a.id) && /^[A-Za-z0-9_-]{1,120}$/.test(a.id));
  const withDate = list.map((a) => ({ ...a, iso: isoDate(a.publishedAt) })).sort((x, y) => String(y.iso).localeCompare(String(x.iso)));

  let xml;
  if (news) {
    // Google News only reads articles from the last two days.
    const cutoff = Date.now() - 2 * 24 * 3600 * 1000;
    let recent = withDate.filter((a) => a.iso && Date.parse(a.iso) >= cutoff);
    // An empty file makes Search Console report "Missing XML tag", so when nothing is recent the newest article is listed.
    if (!recent.length) recent = withDate.filter((a) => a.iso).slice(0, 1);
    xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n` +
      recent.map((a) => `  <url><loc>${esc(SITE + '/share/' + a.id)}</loc><news:news><news:publication><news:name>The Ceylon Review</news:name><news:language>en</news:language></news:publication><news:publication_date>${esc(a.iso)}</news:publication_date><news:title>${esc(a.title)}</news:title></news:news></url>\n`).join('') + '</urlset>\n';
  } else {
    xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${SITE}/</loc><changefreq>daily</changefreq><priority>1.0</priority></url>\n` +
      withDate.map((a) => `  <url><loc>${esc(SITE + '/share/' + a.id)}</loc>${a.iso ? `<lastmod>${esc(a.iso.slice(0, 10))}</lastmod>` : ''}</url>\n`).join('') + '</urlset>\n';
  }
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=600, stale-while-revalidate=3600');
  res.status(200).send(xml);
}

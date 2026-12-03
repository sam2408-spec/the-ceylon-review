// GET /rss.xml — the 30 newest articles as an RSS 2.0 feed (title, link, date, summary).
import { articles as CODE } from './_data.js';
import { SITE, esc, isoDate } from './_render.js';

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
        out.push({ id: d.name.split('/').pop(), title: s('title'), summary: s('summary') || s('subtitle'), category: s('category'), publishedAt: s('publishedAt') });
      }
      token = j.nextPageToken || '';
      if (!token) break;
    }
  } catch { /* the code's own list is enough */ }
  return out;
}

export default async function handler(req, res) {
  const map = new Map();
  for (const a of await cloudArticles()) if (a.title) map.set(a.id, a);
  // The code's text wins for articles it holds (the cloud copy can be an older revision).
  for (const a of CODE) map.set(a.id, { ...map.get(a.id), ...a, summary: a.summary || a.subtitle || (map.get(a.id) || {}).summary });
  const items = [...map.values()]
    .filter((a) => !REMOVED.has(a.id) && /^[A-Za-z0-9_-]{1,120}$/.test(a.id) && a.title)
    .map((a) => ({ ...a, iso: isoDate(a.publishedAt) }))
    .sort((x, y) => String(y.iso).localeCompare(String(x.iso)))
    .slice(0, 30);

  const last = items.find((a) => a.iso);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<?xml-stylesheet type="text/xsl" href="/rss.xsl"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n<channel>\n` +
    `<title>The Ceylon Review</title>\n<link>${SITE}/</link>\n` +
    `<description>An independent publication on law, human rights and global justice, from Sri Lanka.</description>\n<language>en</language>\n` +
    `<atom:link href="${SITE}/rss.xml" rel="self" type="application/rss+xml" />\n` +
    (last ? `<lastBuildDate>${new Date(last.iso).toUTCString()}</lastBuildDate>\n` : '') +
    items.map((a) => `<item>\n<title>${esc(a.title)}</title>\n<link>${esc(SITE + '/share/' + a.id)}</link>\n<guid isPermaLink="true">${esc(SITE + '/share/' + a.id)}</guid>\n` +
      (a.iso ? `<pubDate>${new Date(a.iso).toUTCString()}</pubDate>\n` : '') +
      (a.category ? `<category>${esc(a.category)}</category>\n` : '') +
      (a.summary ? `<description>${esc(a.summary)}</description>\n` : '') + `</item>\n`).join('') +
    `</channel>\n</rss>\n`;
  res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=600, stale-while-revalidate=3600');
  res.status(200).send(xml);
}

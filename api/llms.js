// GET /llms.txt — a short guide to the site for AI tools, built from the same article list as the sitemap.
import { articles as CODE } from './_data.js';
import { SITE, isoDate } from './_render.js';
import { cloudArticles, REMOVED } from './_cloud.js';

// One or two sentences of the summary, cut cleanly.
function brief(s, max = 260) {
  const t = String(s || '').replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const stop = cut.lastIndexOf('. ');
  if (stop > 80) return cut.slice(0, stop + 1);
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:\s]+$/, '') + '…';
}
const line = (s) => String(s || '').replace(/[\[\]]+/g, '').replace(/\s+/g, ' ').trim();

export default async function handler(req, res) {
  const map = new Map();
  for (const a of await cloudArticles()) if (a.title) map.set(a.id, a);
  for (const a of CODE) map.set(a.id, { ...map.get(a.id), ...a });
  const list = [...map.values()]
    .filter((a) => !REMOVED.has(a.id) && /^[A-Za-z0-9_-]{1,120}$/.test(a.id))
    .map((a) => ({ ...a, iso: isoDate(a.publishedAt) }))
    .sort((x, y) => String(y.iso).localeCompare(String(x.iso)));

  const items = list.map((a) => {
    const note = brief(a.summary);
    const date = a.iso ? a.iso.slice(0, 10) : '';
    return `- [${line(a.title)}](${SITE}/share/${a.id})${date ? ` (${date})` : ''}${note ? `: ${note}` : ''}`;
  });

  const body = [
    '# The Ceylon Review',
    '',
    '> An independent publication on law, human rights and global justice, reporting from Sri Lanka. Articles are sourced: allegations are attributed to the people who made them, and denials are set beside them.',
    '',
    'Each article page carries its full text, the date, the author and a list of sources. Figures are credited to the body that issued them.',
    '',
    '## Articles, newest first',
    '',
    ...items,
    '',
    '## Feeds',
    '',
    `- [RSS feed](${SITE}/rss.xml): all articles`,
    `- [Sitemap](${SITE}/sitemap.xml): every article address`,
    `- [News sitemap](${SITE}/news-sitemap.xml): articles from the last two days`,
    '',
  ].join('\n');

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=600, stale-while-revalidate=3600');
  res.status(200).send(body);
}

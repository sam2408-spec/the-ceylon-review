// Shared helpers: turn an article into plain, crawler-readable HTML and NewsArticle JSON-LD.
export const SITE = 'https://www.theceylonreview.lk';

export const esc = (s) =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function absolute(url, fallback) {
  if (!url) return fallback || '';
  if (/^https?:\/\//i.test(url)) return url;
  return SITE + (url.startsWith('/') ? url : '/' + url);
}

// "November 30, 2026" -> "2026-11-30T12:00:00+05:30" (Sri Lanka time). Returns '' if unparseable.
export function isoDate(s) {
  const t = String(s || '').trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(t)) return t.length === 10 ? t + 'T12:00:00+05:30' : t;
  const d = new Date(t + ' 12:00:00 GMT+0530');
  if (isNaN(d.getTime())) return '';
  const p = (n) => String(n).padStart(2, '0');
  const ist = new Date(d.getTime() + 5.5 * 3600 * 1000);
  return `${ist.getUTCFullYear()}-${p(ist.getUTCMonth() + 1)}-${p(ist.getUTCDate())}T${p(ist.getUTCHours())}:${p(ist.getUTCMinutes())}:00+05:30`;
}

// Mirrors the site's article layout rules closely enough for search engines to read the text.
export function bodyHtml(content) {
  const out = [];
  for (const raw of content || []) {
    const c = String(raw);
    const img = c.match(/^\[\[image:([^|\]]+)\|?([^|\]]*)\|?([^\]]*)\]\]$/);
    if (img) {
      const cap = [img[2], img[3]].filter(Boolean).join(' ');
      out.push(`<figure><img src="${esc(absolute(img[1]))}" alt="${esc(img[2] || '')}" loading="lazy" />${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}</figure>`);
    } else if (/^\[\[video:/.test(c)) {
      const v = c.match(/^\[\[video:([^|\]]+)\|?([^\]]*)\]\]$/);
      if (v) out.push(`<figure><video src="${esc(absolute(v[1]))}" controls preload="metadata"></video>${v[2] ? `<figcaption>${esc(v[2])}</figcaption>` : ''}</figure>`);
    } else if (/^FLOWCHART:/.test(c)) {
      const [head, ...rows] = c.split('\n');
      out.push(`<h3>${esc(head.replace(/^FLOWCHART:\s*/, ''))}</h3><ul>${rows.filter(Boolean).map((r) => `<li>${esc(r)}</li>`).join('')}</ul>`);
    } else if (/^[A-Z0-9 ,'’\-&()/]+:\n/.test(c)) {
      const [head, ...rows] = c.split('\n');
      out.push(`<h3>${esc(head.replace(/:$/, ''))}</h3><ul>${rows.filter(Boolean).map((r) => `<li>${esc(r)}</li>`).join('')}</ul>`);
    } else if (/^[IVX]+\.\s+/.test(c) && c.length < 140) {
      out.push(`<h2>${esc(c)}</h2>`);
    } else if (/^[“"]/.test(c) && c.length < 400) {
      out.push(`<blockquote>${esc(c)}</blockquote>`);
    } else {
      out.push(`<p>${esc(c).replace(/\n/g, '<br />')}</p>`);
    }
  }
  return out.join('\n');
}

export function articleBlock(a, author, image) {
  const date = a.publishedAt ? `<time datetime="${esc(isoDate(a.publishedAt))}">${esc(a.publishedAt)}</time>` : '';
  return `<div id="seo-static"><article>
<p><a href="${SITE}/">The Ceylon Review</a>${a.category ? ' · ' + esc(a.category) : ''}</p>
<h1>${esc(a.title)}</h1>
${a.subtitle ? `<p><em>${esc(a.subtitle)}</em></p>` : ''}
<p>By ${esc(author || 'The Ceylon Review')}${date ? ' · ' + date : ''}</p>
${image ? `<img src="${esc(image)}" alt="${esc(a.title)}" />` : ''}
${bodyHtml(a.content)}
</article></div>`;
}

export const STATIC_CSS = '<style>#seo-static{max-width:720px;margin:0 auto;padding:24px 16px;font:18px/1.6 Georgia,serif;color:#1c1c1c;background:#f6f1dc}#seo-static img{max-width:100%;height:auto}#seo-static a{color:#7a1f2b}#seo-static h1{font-size:32px;line-height:1.2}</style>';

export function articleJsonLd(a, author, image, url) {
  const d = isoDate(a.publishedAt);
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: String(a.title).slice(0, 110),
    description: a.summary || a.subtitle || undefined,
    image: image ? [image] : undefined,
    datePublished: d || undefined,
    dateModified: d || undefined,
    author: [{ '@type': 'Person', name: author || 'The Ceylon Review' }],
    publisher: { '@type': 'Organization', name: 'The Ceylon Review', logo: { '@type': 'ImageObject', url: SITE + '/icon-512.png' } },
    mainEntityOfPage: url,
    articleSection: a.category || undefined,
    inLanguage: 'en',
  };
  return `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`;
}

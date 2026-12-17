// Shared by /sitemap.xml and /llms.txt: articles saved in the cloud database, and the list of removed ones.
const cfg = {
  projectId: 'gen-lang-client-0240728514',
  firestoreDatabaseId: 'ai-studio-theceylonreview-8f6bff53-af7a-4544-86a1-73cbef1af2f1',
  apiKey: 'AIzaSyAQa2UZ3VCtUEe7CYx1vtWt6XFgRRLb9cM',
};
export const REMOVED = new Set(['art-sovereign-debt-default', 'art-galle-face-precedents', 'art-surveillance-shadows']);

export async function cloudArticles() {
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

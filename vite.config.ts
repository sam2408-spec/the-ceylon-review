import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';
import {pathToFileURL} from 'url';

// Puts a plain list of articles inside the home page's HTML so search engines can read it and
// follow the links without running JavaScript. The site replaces it as soon as it loads.
function seoHome(): Plugin {
  return {
    name: 'seo-home',
    async transformIndexHtml(html) {
      const {articles} = await import(pathToFileURL(path.resolve(__dirname, 'api/_data.js')).href);
      const when = (s: string) => { const t = Date.parse(s + ' 12:00:00 GMT+0530'); return isNaN(t) ? 0 : t; };
      const esc = (s: string) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      const items = [...articles].sort((a: any, b: any) => when(b.publishedAt) - when(a.publishedAt))
        .map((a: any) => `<li><a href="/share/${esc(a.id)}">${esc(a.title)}</a> <small>${esc(a.publishedAt)}</small><br />${esc(a.summary || a.subtitle)}</li>`).join('');
      const block = `<!--seo-home--><div id="seo-static" style="max-width:720px;margin:0 auto;padding:24px 16px;font:18px/1.6 Georgia,serif"><h1>The Ceylon Review</h1><p>An independent publication on law, human rights and global justice, reporting from Sri Lanka with sourced analysis of public affairs.</p><ul>${items}</ul></div><!--/seo-home-->`;
      return html.replace('<div id="root"></div>', `<div id="root">${block}</div>`);
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), seoHome()],
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
        'lucide-react',
        'firebase/app',
        'firebase/auth',
        'firebase/firestore',
      ],
    },
    server: {
      port: 3000,
      host: '0.0.0.0',
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});

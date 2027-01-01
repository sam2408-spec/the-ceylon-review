import React, { useEffect, useState } from 'react';
import { Clapperboard, Play, X, Clock, Calendar, FileText, ChevronDown } from 'lucide-react';
import { DOCUMENTARIES, Documentary } from '../data/documentaries';

interface ArticleLite { id: string; }
interface DocumentaryHubProps {
  articles: any[];
  onReadArticle: (article: any) => void;
}

function embedUrl(url: string): string | null {
  const yt = /(?:youtu\.be\/|v=|embed\/)([A-Za-z0-9_-]{6,})/.exec(url);
  if (url.includes('youtube.com') || url.includes('youtu.be')) return yt ? `https://www.youtube.com/embed/${yt[1]}?autoplay=1` : null;
  const vm = /vimeo\.com\/(\d+)/.exec(url);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}?autoplay=1`;
  return null;
}

function Player({ film }: { film: Documentary }) {
  const embed = embedUrl(film.videoUrl);
  const box = film.orientation === 'portrait'
    ? 'aspect-[9/16] max-h-[72vh] mx-auto'
    : 'aspect-video w-full';
  if (embed) {
    return (
      <div className={`${box} bg-black rounded overflow-hidden`}>
        <iframe src={embed} title={film.title} className="w-full h-full" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
      </div>
    );
  }
  return (
    <div className={`${box} bg-black rounded overflow-hidden`}>
      <video src={film.videoUrl} poster={film.poster} controls autoPlay playsInline preload="metadata" className="w-full h-full object-contain" />
    </div>
  );
}

export default function DocumentaryHub({ articles, onReadArticle }: DocumentaryHubProps) {
  const [open, setOpen] = useState<Documentary | null>(null);
  const [showSources, setShowSources] = useState(false);
  const [category, setCategory] = useState('All');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(null); };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', onKey); };
  }, [open]);

  const categories = ['All', ...Array.from(new Set(DOCUMENTARIES.map(d => d.category)))];
  const list = DOCUMENTARIES.filter(d => category === 'All' || d.category === category);
  const [featured, ...rest] = list;
  const related = open?.relatedArticleId ? articles.find((a: ArticleLite) => a.id === open.relatedArticleId) : null;

  const openFilm = (f: Documentary) => { setShowSources(false); setOpen(f); };

  const renderCard = (film: Documentary) => (
    <button key={film.id} onClick={() => openFilm(film)} className="group text-left bg-white border-2 border-[#0c1a36]/15 hover:border-[#7a1f2b] rounded shadow-sm hover:shadow-lg transition-all overflow-hidden flex flex-col" id={`doc-card-${film.id}`}>
      <div className="relative bg-[#14264a] aspect-[4/3] overflow-hidden">
        <img src={film.poster} alt={film.title} className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
        <span className="absolute left-3 top-3 bg-[#7a1f2b] text-white text-[10px] font-bold uppercase tracking-[0.15em] px-2 py-1 rounded">{film.category}</span>
        <span className="absolute right-3 bottom-3 flex items-center gap-1 bg-black/70 text-white text-xs font-bold px-2 py-1 rounded"><Clock size={12} />{film.duration}</span>
        <span className="absolute inset-0 flex items-center justify-center"><span className="w-14 h-14 rounded-full bg-white/90 group-hover:bg-[#7a1f2b] text-[#7a1f2b] group-hover:text-white flex items-center justify-center transition-colors shadow-lg"><Play size={24} className="ml-1" fill="currentColor" /></span></span>
      </div>
      <div className="p-4 flex flex-col gap-2 flex-1">
        <h3 className="font-serif font-bold text-lg leading-snug text-stone-900 group-hover:text-[#7a1f2b]">{film.title}</h3>
        <p className="text-sm text-stone-600 leading-relaxed line-clamp-3">{film.subtitle}</p>
        <div className="mt-auto pt-2 flex items-center gap-2 text-[11px] uppercase tracking-wider text-stone-500 font-semibold"><Calendar size={12} />{film.publishedAt}</div>
      </div>
    </button>
  );

  return (
    <div id="viewport-documentaries" className="max-w-7xl mx-auto px-4 mt-8 animate-fade-in">
      <div className="border-b-2 border-[#7a1f2b] pb-5 mb-6">
        <div className="flex items-center gap-3 text-[#7a1f2b]"><Clapperboard size={26} /><span className="font-mono text-xs font-black tracking-[0.25em] uppercase">The Ceylon Review</span></div>
        <h2 className="font-serif text-3xl md:text-5xl font-black text-[#0c1a36] mt-2">Documentaries</h2>
        <p className="text-stone-600 mt-2 max-w-3xl leading-relaxed">Films and reported footage from The Ceylon Review. Every film names what was claimed, who said it, and what the record shows.</p>
      </div>

      {categories.length > 2 && (
        <div className="flex flex-wrap gap-2 mb-6">
          {categories.map(c => (
            <button key={c} onClick={() => setCategory(c)} className={`text-xs uppercase tracking-[0.15em] font-bold px-3 py-1.5 rounded border-2 transition-colors ${category === c ? 'bg-[#7a1f2b] text-white border-[#7a1f2b]' : 'text-[#14264a] border-[#14264a]/25 hover:border-[#7a1f2b]'}`}>{c}</button>
          ))}
        </div>
      )}

      {!featured && <p className="text-stone-500 py-16 text-center">No films in this category yet.</p>}

      {featured && (
        <button onClick={() => openFilm(featured)} className="group w-full text-left grid md:grid-cols-5 bg-[#0c1a36] text-white rounded overflow-hidden border-2 border-[#0c1a36] shadow-xl mb-8 hover:border-[#7a1f2b] transition-colors" id="doc-featured">
          <div className="relative md:col-span-2 bg-black aspect-[4/3] md:aspect-auto md:min-h-[420px] overflow-hidden">
            <img src={featured.poster} alt={featured.title} className="absolute inset-0 w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <span className="absolute inset-0 flex items-center justify-center"><span className="w-20 h-20 rounded-full bg-white/90 group-hover:bg-[#7a1f2b] text-[#7a1f2b] group-hover:text-white flex items-center justify-center transition-colors shadow-xl"><Play size={34} className="ml-1" fill="currentColor" /></span></span>
          </div>
          <div className="md:col-span-3 p-6 md:p-10 flex flex-col justify-center gap-4">
            <div className="flex flex-wrap items-center gap-3 text-[11px] uppercase tracking-[0.2em] font-bold">
              <span className="bg-[#7a1f2b] px-2 py-1 rounded">Latest film</span><span className="text-white/70">{featured.category}</span>
              <span className="flex items-center gap-1 text-white/70"><Clock size={12} />{featured.duration}</span>
            </div>
            <h3 className="font-serif font-black text-3xl md:text-4xl leading-tight">{featured.title}</h3>
            <p className="text-white/85 text-lg leading-relaxed">{featured.subtitle}</p>
            <p className="text-white/70 leading-relaxed">{featured.description}</p>
            <div className="text-xs uppercase tracking-wider text-white/60 font-semibold">{featured.credit} · {featured.publishedAt}</div>
          </div>
        </button>
      )}

      {rest.length > 0 && (
        <>
          <h3 className="font-serif text-2xl font-bold text-[#0c1a36] mb-4 border-l-4 border-[#7a1f2b] pl-3">More films</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">{rest.map(f => renderCard(f))}</div>
        </>
      )}

      {open && (
        <div className="fixed inset-0 z-[100] bg-black/85 overflow-y-auto" onClick={() => setOpen(null)} id="doc-modal">
          <div className="min-h-full flex items-start md:items-center justify-center p-3 md:p-8">
            <div className="relative bg-white w-full max-w-3xl rounded shadow-2xl border-2 border-[#7a1f2b]" onClick={e => e.stopPropagation()}>
              <button onClick={() => setOpen(null)} className="absolute right-2 top-2 z-10 w-9 h-9 rounded-full bg-black/70 hover:bg-[#7a1f2b] text-white flex items-center justify-center" aria-label="Close"><X size={18} /></button>
              <div className="bg-black p-2 md:p-4"><Player film={open} /></div>
              <div className="p-5 md:p-8 space-y-4">
                <div className="flex flex-wrap items-center gap-3 text-[11px] uppercase tracking-[0.2em] font-bold text-[#7a1f2b]">
                  <span>{open.category}</span><span className="text-stone-400">·</span><span className="text-stone-500">{open.duration}</span><span className="text-stone-400">·</span><span className="text-stone-500">{open.publishedAt}</span>
                </div>
                <h3 className="font-serif font-black text-2xl md:text-3xl text-stone-900 leading-tight">{open.title}</h3>
                <p className="text-stone-700 leading-relaxed">{open.description}</p>
                <div className="text-sm text-stone-500 font-semibold">{open.credit}</div>
                <div className="flex flex-wrap gap-3 pt-1">
                  {related && (
                    <button onClick={() => { setOpen(null); onReadArticle(related); }} className="flex items-center gap-2 bg-[#14264a] hover:bg-[#7a1f2b] text-white text-xs uppercase tracking-[0.15em] font-bold px-4 py-2.5 rounded transition-colors"><FileText size={14} />Read the article</button>
                  )}
                  {open.sources && (
                    <button onClick={() => setShowSources(s => !s)} className="flex items-center gap-2 border-2 border-[#14264a]/30 hover:border-[#7a1f2b] text-[#14264a] text-xs uppercase tracking-[0.15em] font-bold px-4 py-2.5 rounded transition-colors">Sources<ChevronDown size={14} className={showSources ? 'rotate-180' : ''} /></button>
                  )}
                </div>
                {open.sources && showSources && (
                  <ul className="list-disc pl-5 space-y-1.5 text-sm text-stone-600 leading-relaxed border-t border-stone-200 pt-4">{open.sources.map(s => <li key={s}>{s}</li>)}</ul>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

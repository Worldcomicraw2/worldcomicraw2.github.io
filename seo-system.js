/* Worldcomicraw2 SEO metadata and structured-data layer. */
(async()=>{
  if(location.pathname.startsWith('/admin')) return;
  if(document.documentElement.dataset.mangaAtlasSeo==='ready') return;
  document.documentElement.dataset.mangaAtlasSeo='ready';

  const esc=v=>String(v??'').replace(/[&<>\"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[m]));
  const base='https://worldcomicraw2.github.io';
  const upsert=(selector,attrs)=>{
    let el=document.head.querySelector(selector);
    if(!el){el=document.createElement('meta');document.head.appendChild(el)}
    Object.keys(attrs).forEach(k=>el.setAttribute(k,attrs[k]));
    return el;
  };
  const canonical=url=>{
    let el=document.head.querySelector('link[rel="canonical"]');
    if(!el){el=document.createElement('link');el.rel='canonical';document.head.appendChild(el)}
    el.href=url; return el;
  };
  const jsonLd=data=>{
    const old=document.head.querySelector('script[data-manga-atlas-seo-jsonld]');
    if(old) old.remove();
    const s=document.createElement('script');
    s.type='application/ld+json';
    s.dataset.mangaAtlasSeoJsonld='1';
    s.textContent=JSON.stringify(data);
    document.head.appendChild(s);
  };

  try{
    const path=location.pathname;
    const params=new URLSearchParams(location.search);
    const slug=params.get('slug');

    // The legacy chapter reader owns its metadata and canonical URL.
    // Generated /chapters/ pages already contain complete server-readable metadata.
    if(path==='/chapter.html'||path==='/chapter'||path.startsWith('/chapters/')) return;

    if(path==='/'){
      document.title='Worldcomicraw2 — Latest Manga Chapters & Raw Releases';
      upsert('meta[name="description"]',{name:'description',content:'Worldcomicraw2 — discover the latest manga chapters, raw releases and new chapter updates.'});
      canonical(base+'/');
      jsonLd({'@context':'https://schema.org','@type':'WebSite',name:'Worldcomicraw2',url:base+'/',description:'Latest manga chapters and raw releases on Worldcomicraw2.'});
      return;
    }

    if(path==='/latest-chapters.html'){
      canonical(base+'/latest-chapters.html');
      jsonLd({'@context':'https://schema.org','@type':'CollectionPage',name:'Latest Manga Chapters & Raw Releases | Worldcomicraw2',url:base+'/latest-chapters.html',isPartOf:{'@type':'WebSite',name:'Worldcomicraw2',url:base+'/'}});
    }
  }catch(e){console.warn('Worldcomicraw2 SEO System unavailable',e)}
})();

const fs=require('fs');
const path=require('path');

const root=process.cwd();
const readJson=(p)=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const esc=(s)=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const imageUrl=(u)=>{
  u=String(u||'');
  return /^https?:\/\//i.test(u)?u:'https://worldcomicraw2.github.io/'+u.replace(/^\/+/, '');
};

const sources=[
  readJson('data/content.json').chapters||[],
  readJson('data/manual-chapters.json').chapters||[],
  readJson('data/upcoming-chapters.json').chapters||[],
  readJson('data/extra-chapters.json').chapters||[]
];
const map=new Map();
for(const list of sources) for(const c of list) if(c&&c.slug) map.set(String(c.slug),c);
const chapters=[...map.values()];
const images=c=>(Array.isArray(c.pages)?c.pages:[]).map(p=>typeof p==='string'?p:(p?.url||p?.path||p?.src||'')).map(p=>String(p||'').trim()).filter(Boolean);
const readyChapters=chapters.filter(c=>images(c).length);
const chapterUrl=c=>'/chapters/'+encodeURIComponent(String(c.slug).trim())+'/';
const chapterDate=c=>{const v=c.updatedAt||c.updated_at||c.createdAt||c.created_at;const d=Date.parse(v);return Number.isFinite(d)?new Date(d).toISOString():''};

fs.rmSync(path.join(root,'chapters'),{recursive:true,force:true});

for(const c of chapters){
  const slug=String(c.slug).trim();
  const title=String(c.title||('Chapter '+(c.number??''))).trim();
  const canonical='https://worldcomicraw2.github.io'+chapterUrl(c);
  const imgs=images(c);
  const lang=/\b(?:eng|english)\b/i.test(slug+' '+title)||c.language==='en'?'en':'ja';
  const body=imgs.length
    ? imgs.map((u,i)=>'<img class="page" src="'+esc(imageUrl(u))+'" alt="'+esc(title)+'" loading="'+(i<2?'eager':'lazy')+'" decoding="async"><div class="ad-slot" data-ad-slot="after-page-'+(i+1)+'">Advertisement</div>').join('')
    : '<div class="coming"><p>Chapter images are not available yet.</p></div>';
  const firstImage=imgs.length?imageUrl(imgs[0]):'';
  const robots=imgs.length?'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1':'noindex,follow';
  const html='<!doctype html><html lang="'+lang+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="'+robots+'"><link rel="canonical" href="'+canonical+'"><title>'+esc(title)+' | Worldcomicraw2</title><meta name="description" content="'+esc('Read '+title+' on Worldcomicraw2. Chapter '+(c.number??'')+' with the latest manga release and page images.')+'"><meta property="og:type" content="article"><meta property="og:site_name" content="Worldcomicraw2"><meta property="og:title" content="'+esc(title)+' | Worldcomicraw2"><meta property="og:description" content="'+esc('Read '+title+' on Worldcomicraw2. Chapter '+(c.number??'')+' with the latest manga release and page images.')+'"><meta property="og:url" content="'+canonical+'">'+(firstImage?'<meta property="og:image" content="'+esc(firstImage)+'">':'')+'<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@type':'Article',headline:title,inLanguage:lang,description:'Read '+title+' on Worldcomicraw2.',url:canonical,image:firstImage?[firstImage]:undefined,datePublished:c.createdAt||undefined,dateModified:c.updatedAt||c.createdAt||undefined,mainEntityOfPage:{'@type':'WebPage','@id':canonical},publisher:{'@type':'Organization',name:'Worldcomicraw2',url:'https://worldcomicraw2.github.io/'}})+'</script><style>*{box-sizing:border-box}body{margin:0;background:#07080b;color:#f5f5f7;font-family:Arial,system-ui,sans-serif}.bar{padding:14px 5%;border-bottom:1px solid #222733;background:#0c0e13}.bar a{color:#b7bdc9;text-decoration:none}.copy{max-width:1000px;margin:auto;padding:30px 5% 18px}.copy h1{margin:0 0 10px;line-height:1.25}.copy p{color:#aeb6c4;line-height:1.7}.reader{max-width:1000px;margin:auto}.page{display:block;width:100%;height:auto;margin:0 auto}.ad-slot{display:flex;align-items:center;justify-content:center;min-height:100px;margin:0 auto 14px;max-width:1000px;border:1px dashed #354052;background:#0c1018;color:#8793a6;font-size:12px;letter-spacing:.08em;text-transform:uppercase}.coming{margin:50px 5%;padding:30px;border:1px solid #2d3a4d;border-radius:16px;text-align:center}.related{max-width:900px;margin:30px auto 70px;padding:24px 5%;color:#aeb6c4}</style><script src="/analytics.js"></script></head><body><header class="bar"><a href="/">← Worldcomicraw2</a></header><main id="reader" class="reader"><section class="copy"><h1>'+esc(title)+'</h1><p>Read '+esc(title)+' on Worldcomicraw2. Chapter '+esc(c.number??'')+'.</p></section><div class="reader">'+body+'</div></main><script src="/ads-system.js?v=17" defer></script></body></html>';
  const dir=path.join(root,'chapters',slug);
  fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,'index.html'),html);
}

const fixed=[
  'https://worldcomicraw2.github.io/',
  'https://worldcomicraw2.github.io/latest-chapters.html',
  'https://worldcomicraw2.github.io/japan-blog.html',
  'https://worldcomicraw2.github.io/blog.html',
  'https://worldcomicraw2.github.io/france-blog.html'
];
const urls=fixed.map(u=>'<url><loc>'+esc(u)+'</loc></url>');
// Only publish canonical chapter URLs after actual image paths have been added.
for(const c of readyChapters){
  const changed=chapterDate(c).slice(0,10);
  urls.push('<url><loc>'+esc('https://worldcomicraw2.github.io'+chapterUrl(c))+'</loc>'+(changed?'<lastmod>'+changed+'</lastmod>':'')+'</url>');
}
fs.writeFileSync(path.join(root,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  '+urls.join('\n  ')+'\n</urlset>\n');

const latestPath=path.join(root,'latest-chapters.html');
if(fs.existsSync(latestPath)){
  let html=fs.readFileSync(latestPath,'utf8');
  const links=readyChapters.slice().sort((a,b)=>chapterDate(b).localeCompare(chapterDate(a))||Number(b.number||0)-Number(a.number||0)).map(c=>'<a href="'+esc(chapterUrl(c))+'">'+esc(c.title||('Chapter '+(c.number??'')))+'<small>Chapter images available</small></a>').join('');
  const marker=/(<div class="static-list" aria-label="Latest manga chapter links">)[\s\S]*?(<\/div>)/;
  if(!marker.test(html))throw new Error('Latest chapter directory marker is missing');
  html=html.replace(marker,(_,open,close)=>open+links+close);
  fs.writeFileSync(latestPath,html);
}
console.log('Generated '+chapters.length+' static chapter pages and rebuilt sitemap.');

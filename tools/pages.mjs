// A project Pages site lives below /solar-fold-lab/. Keep runtime URLs
// relative and publish crawlable editions even for clients with no script.
import { readFileSync, writeFileSync } from 'node:fs';
import { traditionalChinese } from './translate.mjs';

const base = 'https://willycheng-dev.github.io/solar-fold-lab/';
const web = 'https://solar-fold.ywcheng.chatgpt.site/';
const template = readFileSync('dist/index.html','utf8');
const write = (name, data) => writeFileSync('dist/'+name, data);
const versions = ['','en.html','zh-TW.html'];

for (const slug of versions) {
  const zh = slug === 'zh-TW.html';
  const locale = zh ? 'zh-TW' : 'en';
  const title = zh ? '降維實驗室 · 太陽系成畫' : 'Solar Fold Lab · Track the equator on one Three.js mesh';
  const description = zh
    ? '地球少了一個維度，赤道會去哪裡？拖動滑桿讓行星展開到原直徑的 24 倍，再把你的視角做成明信片。'
    : 'Where does the equator go when a planet loses a dimension? Scrub one Three.js mesh from a sphere to a disk 24 times as wide.';
  const head = [
    '<link rel="canonical" href="'+base+slug+'">',
    '<meta property="og:url" content="'+base+slug+'">',
    '<meta property="og:locale" content="'+(zh?'zh_TW':'en_US')+'">'
  ];
  if(slug) {
    // Any explicit, conflicting ?lang= takes precedence over a filename.
    head.push('<script>{const u=new URL(location.href),p=u.searchParams.get("lang")?.toLowerCase();'+
      'const l=p==="en"?"en":["zh","zh-tw","zh-hant"].includes(p)?"zh-TW":null;'+
      'if(l&&l!==document.documentElement.dataset.edition){u.pathname=u.pathname.replace(/[^/]+$/,l+".html");location.replace(u.href)}}<\/script>');
  }
  const html = (zh ? traditionalChinese(template) : template)
    .replace('<html lang=',slug?'<html data-edition="'+locale+'" lang=':'<html lang=')
    .replace(/<title>[^<]*<\/title>/,'<title>'+title+'</title>')
    .replace(/<meta property="og:title"[^>]*>/,'<meta property="og:title" content="'+title+'">')
    .replace(/<meta (name="description"|property="og:description")[^>]*>/g,'<meta $1 content="'+description+'">')
    .replace(web+'lab/?lang=en',base+'en.html')
    .replace(web+'lab/?lang=zh-TW',base+'zh-TW.html')
    .replace(web+'lab/',base)
    .replace(web+'social/lab-en.jpg',base+'social/lab-'+locale+'.jpg')
    .replaceAll(web+'?utm_source=github',web+'?lang='+locale+'&amp;utm_source=pages')
    .replace('</head>',head.join('\n  ')+'\n</head>');
  if (/<(?:script|link|img)[^>]+(?:href|src)="\//.test(html)
    || !html.includes('lang="'+locale+'"')
    || !html.includes(zh?'>降維實驗室<':'>Fold lab<')
    || !html.includes(base+'social/lab-'+locale+'.jpg')) throw Error('Invalid Pages entry '+slug);
  write(slug||'index.html',html);
}
write('.nojekyll','');
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
  versions.map(v=>'  <url><loc>'+base+v+'</loc></url>').join('\n')+'\n</urlset>\n');
write('404.html','<!doctype html><html lang="en"><meta charset="utf-8">'+
  '<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">'+
  '<title>404 · Solar Fold Lab</title><style>body{background:#070a11;color:#f3eee6;margin:18vh 8vw;font:1rem/1.7 system-ui}a{color:#ffbf85;display:block;padding:.6rem 0}</style>'+
  '<main><h1>404 · Solar Fold Lab</h1><a href="'+base+'en.html">Return to the experiment</a><a lang="zh-TW" href="'+base+'zh-TW.html">回到降維實驗室</a></main></html>\n');
console.log('Pages ready for',base);

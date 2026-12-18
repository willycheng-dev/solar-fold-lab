// The explicit locale is part of every share link. Visiting a link never
// changes a preference that a viewer set with the language control.
export function chooseLocale(search, preferred, languages=[]) {
  const key=new URLSearchParams(search).get('lang')?.toLowerCase();
  if(key==='en')return 'en';
  if(key==='zh'||key==='zh-tw'||key==='zh-hant')return 'zh-TW';
  if(['en','zh-TW'].includes(preferred))return preferred;
  return /^zh(?:-|$)/i.test(languages[0]||'')?'zh-TW':'en';
}
let saved;
try{if(typeof window!=='undefined')saved=localStorage.getItem('sf-locale')}catch{}
export const locale=typeof location==='undefined'?'zh-TW':
  chooseLocale(location.search,globalThis.document?.documentElement?.dataset?.edition || saved,globalThis.navigator?.languages?.length?navigator.languages:[globalThis.navigator?.language]);
export const en=locale==='en';
export const t=(zh,english)=>en?english:zh;
export function languageLink(language,params={}){
  const url=new URL(location.href);
  if(globalThis.document?.documentElement?.dataset?.edition){
    url.pathname=url.pathname.replace(/\/(?:en|zh-TW)\.html$/,'/'+language+'.html');
  }
  url.searchParams.set('lang',language);
  for(const [key,v] of Object.entries(params))url.searchParams.set(key,v);
  return url.href;
}
export function setLanguage(language,params,fragment){
  try{localStorage.setItem('sf-locale',language)}catch{}
  const url=new URL(languageLink(language,params));
  if(fragment!==undefined)url.hash=fragment;
  location.assign(url.href);
}
if(typeof document!=='undefined')document.documentElement.lang=locale;

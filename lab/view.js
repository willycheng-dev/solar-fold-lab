// The fragment describes a view, never a user. It is not included in web
// requests. A short ?p=… URL remains valid for links in the original release.
// Leave a hairline on the screen so rasterization cannot drop the whole disk.
export const EDGE_ANGLE=.0024;
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const limit=(value,min,max,fallback)=>{
  if(typeof value!=='string'||!value.trim()||!Number.isFinite(+value))return fallback;
  return clamp(Number(value),min,max);
};
const compact=x=>String(Number(x.toFixed(7)));
export function viewFromURL(input){
  const url=new URL(input),f=new URLSearchParams(url.hash.slice(1));
  const p=limit(f.get('p')??url.searchParams.get('p'),0,1,.24);
  const az=limit(f.get('az'),-Math.PI*2,Math.PI*2,.32);
  const elevation=limit(f.get('el'),EDGE_ANGLE,1.55,.465);
  const edge=f.get('edge')==='1';
  const lock=f.has('lock')?{
    p:limit(f.get('lock'),0,1,p),
    el:limit(f.get('le'),EDGE_ANGLE,1.55,edge ? EDGE_ANGLE : elevation)
  }:null;
  const grid=f.get('grid')==='1';
  const detail=grid&&!edge&&!lock&&f.get('detail')==='1';
  return {p,az,elevation,edge,grid,lock,...(detail?{detail:true}:{})};
}
export function viewHash({p,az,elevation,grid,edge,lock,detail}){
  const hash=new URLSearchParams();
  hash.set('p',compact(p));
  if(az!==.32)hash.set('az',compact(az%(2*Math.PI)));
  if(elevation!==.465)hash.set('el',compact(elevation));
  if(grid)hash.set('grid','1');
  if(detail&&grid&&!edge&&!lock)hash.set('detail','1');
  if(edge)hash.set('edge','1');
  if(lock){hash.set('lock',compact(lock.p));hash.set('le',compact(lock.el))}
  return '#'+hash;
}
// Accumulate only motion toward a tilt. A horizontal sweep clears the
// pending tilt, so the finger can turn a corner without lifting. The first
// 12 CSS pixels are a dead zone, never applied to the camera on release.
export function edgeDrag(dx,dy,pending=0){
  const lift=Math.max(0,pending+dy-Math.abs(dx));
  return {lift,tilt:Math.max(0,lift-12)*.007};
}
export const returnAngle=angle=>angle<.12 ? .465 : angle;
export function shareURL(state,locale,medium='lab'){
  const url=new URL('https://solar-fold.ywcheng.chatgpt.site/lab/');
  url.searchParams.set('lang',locale==='zh-TW'?locale:'en');
  url.searchParams.set('utm_source','share');
  url.searchParams.set('utm_content',medium==='postcard'?'postcard':'lab');
  url.hash=viewHash(state);
  return url.href;
}

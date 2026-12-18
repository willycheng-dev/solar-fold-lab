import {shareURL,viewHash,viewFromURL} from '../lab/view.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {EDGE_ANGLE,edgeDrag,returnAngle} from '../lab/view.js';
import {dimensions,meridian,materialRing} from '../lab/model.js';
import {createFold} from '../lab/mesh.js';
import {chooseLocale} from '../src/locale.js';

test('cap inversion, bounds, strictly growing radius and area',()=>{
 let prev=-1;
 for(let i=0;i<=20000;i++){
  const p=i/20000;
  const d=dimensions(p);
  const h=d.cut+1;
  assert.ok(Math.abs(h*h*(3-h)/4-p)<1e-12);
  assert.ok(d.lip>=0&&d.lip<=d.radius);
  assert.ok(d.radius>prev);
  assert.ok(d.radius**2<=(24**2));
  prev=d.radius;
 }
 assert.equal(dimensions(-5).radius,0);
 assert.equal(dimensions(2).radius,24);
 assert.equal(dimensions(1).lip,0);
});

test('both meridians meet on the plane, including first and last contact',()=>{
 for(const p of [0,1e-12,.00001,.003,.01,.18,.333,.5,.9,.995,.999999999,1]){
  const d=dimensions(p);
  const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-8);
  for(const t of [-1e-12,0,1e-12]){
   const [r,y,lat]=meridian(d,t);
   close(r,d.lip);close(y,0);close(lat,d.cut);
  }
  for(let row=-100;row<=100;row++){
   const [r,y,lat]=meridian(d,row/100);
   assert.ok(r>=0&&y>=0&&lat>=-1&&lat<=1);
   if(row<=0||p===1)close(y,0);
   if(p===0&&row>=0)close(r*r+(y-1)**2,1);
  }
 }
});

test('one indexed mesh, no cracks at the seam and no buffer churn',()=>{
 const n=16,rows=8,fold=createFold(n,rows);
 const {geometry}=fold.mesh;
 const positions=geometry.attributes.position.array;
 assert.equal(geometry.index.count,n*rows*12);
 for(const t of [0,.001,.5,.99,1,.3]){
  fold.update(t);
  assert.equal(geometry.attributes.position.array,positions);
  for(let r=0;r<=2*rows;r++){
   const a=r*(n+1)*3,b=a+n*3;
   assert.deepEqual(positions.slice(a,a+3),positions.slice(b,b+3));
  }
  assert.ok(positions.every(Number.isFinite));
 }
 fold.dispose();
});

test('a shared URL takes precedence over a local language preference',()=>{
 assert.equal(chooseLocale('?lang=en','zh-TW',['zh-Hant']),'en');
 assert.equal(chooseLocale('?lang=zh-TW','en'),'zh-TW');
 assert.equal(chooseLocale('','en',['zh-TW']),'en');
 assert.equal(chooseLocale('',null,['zh-Hant-TW']),'zh-TW');
 assert.equal(chooseLocale('',null,['pt-BR']),'en');
});

test('share links preserve a locked camera, grid and edge-on mode without campaign leakage',()=>{
 const pose={p:.39,az:1.12,elevation:.343,edge:true,grid:true,lock:{p:.17,el:.42}};
 const url=new URL(shareURL(pose,'zh-TW'));
 assert.equal(url.origin+url.pathname,'https://solar-fold.ywcheng.chatgpt.site/lab/');
 assert.equal(url.search,'?lang=zh-TW&utm_source=share&utm_content=lab');
 assert.deepEqual(viewFromURL(url),pose);
 assert.equal(viewHash(viewFromURL(url)),url.hash);
 assert.deepEqual(viewFromURL('file:///demo.html'+url.hash),pose);
});
test('malformed links are bounded and older links retain their original progress',()=>{
 const url='https://example.com/lab/?p=.63';
 assert.equal(viewFromURL(url).p,.63);
 assert.equal(viewFromURL(url+'#p=0').p,0);
 assert.equal(viewFromURL(url+'#p=abc&az=Infinity&el=nan').az,.32);
 assert.equal(viewFromURL(url+'#p=abc&az=Infinity&el=nan').p,.24);
 assert.equal(viewFromURL(url+'#p=2&el=3').p,1);
 assert.equal(viewFromURL(url+'#p=-5&el=3').p,0);
 assert.equal(viewFromURL(url+'#p=2&el=3').elevation,1.55);
});

test('gold material latitude travels through a fixed seam without switching mesh indices',()=>{
  for(const latitude of [-1,-.8,-.18,0,.36,.86,1]){
    const h=1+latitude,contact=h*h*(3-h)/4;
    let last=Infinity;
    for(const p of [...new Set([0,.00001,.03,.24,.499999,.5,.500001,.79,.999999,1,contact])].sort((a,b)=>a-b)){
      const d=dimensions(p),point=materialRing(d,latitude);
      assert.ok(point.t>=-1-1e-9&&point.t<=1+1e-9);
      assert.ok(point.t<=last+1e-8);
      last=point.t;
      const [radius,y,lat]=meridian(d,point.t);
      assert.ok(Math.abs(lat-latitude)<1e-7);
      assert.ok(radius>=0&&Math.abs(radius-point.radius)<1e-8);
      if(p>=contact)assert.ok(y<1e-7);
      if(Math.abs(p-contact)<1e-8)assert.ok(Math.abs(d.lip-radius)<1e-7);
    }
  }
  assert.throws(()=>materialRing(dimensions(.5),1.2),RangeError);
  assert.equal(materialRing(dimensions(.5)).t,0);
  assert.equal(materialRing(dimensions(1)).radius,12);
});
test('the near-grazing angle stays readable on mobile and survives a locked share',()=>{
  const v={p:1,az:.32,elevation:.465,edge:true,grid:false,lock:{p:.25,el:EDGE_ANGLE}};
  assert.deepEqual(viewFromURL(shareURL(v,'en')),v);
  assert.ok(390*.94*Math.sin(EDGE_ANGLE)>.8);
  assert.ok(920*.94*Math.sin(EDGE_ANGLE)<2.2);
});
test('the edge-on latch ignores off-axis jitter and releases for a tilt',()=>{
  for(const [x,y] of [[80,1],[-85,7],[4,11],[80,55],[0,-17]])assert.equal(edgeDrag(x,y).tilt,0);
  assert.equal(edgeDrag(3,16).tilt,.007);
  let motion=edgeDrag(180,2);
  for(let j=0;j<6;j++)motion=edgeDrag(0,5,motion.lift);
  assert.equal(motion.tilt,18*.007);
  assert.deepEqual(edgeDrag(40,1,9),{lift:0,tilt:0});
  assert.equal(returnAngle(EDGE_ANGLE+.007),.465);
  assert.equal(returnAngle(.21),.21);
});
test('postcard links keep just the pose and approved medium',()=>{
  const v=viewFromURL('https://example.com/?utm_source=threads#p=.777&el=.531&grid=1');
  const link=new URL(shareURL(v,'zh-TW','postcard'));
  assert.equal(link.search,'?lang=zh-TW&utm_source=share&utm_content=postcard');
  assert.deepEqual(viewFromURL(link),v);
  assert.equal(new URL(shareURL(v,'en','unexpected')).searchParams.get('utm_content'),'lab');
});
test('the lab has no external runtime resources in the single-file edition',()=>{
 const entry=readFileSync('index.html','utf8');
 assert.ok(!/<(?:script|img)\b[^>]*\ssrc=["'](https?:|\/\/)/i.test(entry));
 for(const f of ['lab/main.js','lab/postcard.js','lab/view.js','lab/surface.js']){
  const src=readFileSync(f,'utf8');
  assert.doesNotMatch(src,/\b(fetch|sendBeacon|XMLHttpRequest|WebSocket)\s*\(/);
 }
});

test('invalid geometry inputs fail before changing a single vertex',()=>{
  const fold=createFold(12,9);
  const d=fold.update(.5);
  const buffer=fold.mesh.geometry.attributes.position;
  const positions=buffer.array.slice(),version=buffer.version;
  for(const value of [NaN,Infinity,-Infinity,'0.5',undefined,null]){
    assert.throws(()=>dimensions(value),RangeError);
    assert.throws(()=>fold.update(value),RangeError);
    assert.throws(()=>meridian(d,value),RangeError);
    for(const key of ['cut','radius','lip','p']){
      const broken={...d,[key]:value};
      assert.throws(()=>materialRing(broken),RangeError);
      assert.throws(()=>meridian(broken,0),RangeError);
    }
  }
  assert.equal(buffer.version,version);
  assert.deepEqual(buffer.array,positions);
  fold.dispose();
  for(const invalid of [null,{}, {...d,cut:2},{...d,p:2},{...d,lip:7,radius:2},{...d,lip:-.01}]){
    assert.throws(()=>materialRing(invalid),RangeError);
  }
  for(const [n,r] of [[0,13],[1,1],[3,0],[5,.25],[Infinity,3]])assert.throws(()=>createFold(n,r),RangeError);
});
test('rows close exactly at the rim, seam and pole even with arithmetic drift',()=>{
  for(const p of [0,.01,.24,.39,.5,.71,.99,1]){
    const d=dimensions(p);
    assert.deepEqual(meridian(d,0),[d.lip,0,d.cut]);
    for(const t of [-50,-1.0000001,-1])assert.deepEqual(meridian(d,t),[d.radius,0,-1]);
    for(const t of [49*(1/49),1-Number.EPSILON,1,1+Number.EPSILON,2])
      assert.deepEqual(meridian(d,t),[0,1-d.cut,1]);
  }
});
test('close-up URLs can only zoom a visible equator with an unlocked oblique camera',()=>{
  const link='https://example.test/#p=.5&grid=1&detail=1';
  const pose=viewFromURL(link);
  assert.equal(pose.detail,true);
  assert.deepEqual(viewFromURL(shareURL(pose,'en','postcard')),pose);
  for(const suffix of ['&edge=1','&lock=0'])assert.equal(viewFromURL(link+suffix).detail,undefined);
  assert.equal(viewFromURL(link.replace('grid=1','grid=0')).detail,undefined);
  assert(!viewHash({...pose,edge:true}).includes('detail'));
});

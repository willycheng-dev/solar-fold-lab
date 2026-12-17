import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dimensions,meridian} from '../lab/model.js';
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

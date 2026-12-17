import * as THREE from 'three';
import {createFold} from './mesh.js';
import {en,locale,setLanguage,t} from '../src/locale.js';

const $=id=>document.getElementById(id);

$('cinema').href=$('watch').href='https://solar-fold.ywcheng.chatgpt.site/?lang='+locale+'&utm_source=github&utm_content=lab';
if(!en){
  document.title='降維實驗室 · 太陽系成畫';
  for(const [id,text] of Object.entries({
    title:'降維實驗室',lead:'移動切面，看一顆行星如何一圈圈攤開。',
    volume:'已攤平的體積',run:'播放',reset:'重設',grid:'線框',lock:'固定鏡頭',edge:'側視',
    diameter:'圓盤直徑 ÷ 原球直徑',hint:'拖曳旋轉視角',watch:'回放映室',language:'EN'
  }))$(id).textContent=text;
  $('cinema').querySelector('span').textContent='太陽系成畫';
  $('scene').setAttribute('aria-label','拖曳或用方向鍵旋轉行星');
  $('language').lang='en';
}
$('language').title=t('Switch to English','切換為繁體中文');
$('language').onclick=()=>{
  setLanguage(en?'zh-TW':'en',{p:(Number($('fraction').value)/1000).toFixed(3)});
};
const input=$('fraction'),canvas=$('scene'),stage=$('theatre');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(v,lo,hi)=>Math.min(Math.max(v,lo),hi);
const init=Number(new URLSearchParams(location.search).get('p')??'.24');
const initial=Number.isFinite(init)?clamp(init,0,1):.24;
let renderer;
try{renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})}
catch{
  $('error').hidden=false;
  $('error').textContent=t('這個範例需要 WebGL 2。你仍可回放映室觀看電影。','This demo needs WebGL 2. The film is still available in the cinema.');
  $('hint').hidden=true;
  for(const el of document.querySelectorAll('.panel button,input'))el.disabled=true;
}
if(renderer)start();

function start(){
  const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-4,4,4,-4,.05,240);
  const fold=createFold();
  scene.add(fold.mesh);

  // A reproducible star field uses one draw call, with no remote assets.
  let seed=31;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const stars=new Float32Array(1750*3);
  for(let i=0;i<stars.length;i+=3){
    stars[i]=(random()-.5)*2;
    stars[i+1]=(random()-.5)*2;
    stars[i+2]=random();
  }
  const starGeometry=new THREE.BufferGeometry();
  starGeometry.setAttribute('position',new THREE.BufferAttribute(stars,3));
  const starShader=new THREE.ShaderMaterial({
    depthWrite:false,transparent:true,uniforms:{dpr:{value:1}},
    vertexShader:`varying float intensity;uniform float dpr;
    void main(){gl_Position=vec4(position.xy,.999,1.);intensity=pow(position.z,5.);
      gl_PointSize=(.7+1.15*intensity)*dpr;}`,
    fragmentShader:`varying float intensity;
    void main(){gl_FragColor=vec4(.71,.84,1.,(.045+.56*intensity)*(1.-smoothstep(.02,.5,length(gl_PointCoord-.5))));}`
  });
  const field=new THREE.Points(starGeometry,starShader);
  field.frustumCulled=false;
  scene.add(field);

  let p=initial,az=.32,el=.465,frozen=false,grid=false,edge=false;
  let playing=false,last=0,frame=0,lost=false,dirty=true,geometryDirty=true;
  let dims,aspect=1,span=4,target=.38,prevElevation=el;
  function composition(d){
    // Keep the sphere large at contact. Retreat gradually to fit the final
    // disk. Both camera modes use the same orthographic lens.
    const top=(1-d.cut)*Math.cos(el);
    const bottom=d.radius*Math.abs(Math.sin(el));
    const above=Math.max(top+.32*(1-p),bottom);
    const coverage=.57+.37*Math.sqrt(d.p);
    const halfWidth=Math.max(1.34,d.radius/coverage);
    return {size:Math.max(halfWidth/aspect,(above+bottom)*.58/coverage,1.63),centre:(above-bottom)*.49};
  }
  function resize(){
    const w=stage.clientWidth,h=stage.clientHeight;
    if(!w||!h)return;
    aspect=w/h;
    const density=Math.min(devicePixelRatio,2,Math.sqrt(2350000/(w*h)));
    renderer.setPixelRatio(density);renderer.setSize(w,h,false);
    starShader.uniforms.dpr.value=density;
    request();
  }
  function display(){
    if(geometryDirty){
      dims=fold.update(p);
      $('percent').value=(100*p).toFixed(1).replace(/\.0$/,'')+'%';
      input.value=Math.round(p*1000);
      input.setAttribute('aria-valuetext',$('percent').value);
      $('ratio').value=dims.radius.toFixed(2)+'×';
      geometryDirty=false;
    }
    const fit=composition(dims);
    // Locked means the same number of world units per screen pixel while
    // the slider moves. Lock from the current frame to prevent a jump.
    if(!frozen){span=fit.size;target=fit.centre}
    camera.top=span;camera.bottom=-span;camera.left=-aspect*span;camera.right=aspect*span;
    camera.position.set(90*Math.cos(el)*Math.sin(az),90*Math.sin(el),90*Math.cos(el)*Math.cos(az));
    camera.lookAt(0,0,0);
    camera.translateY(target);
    camera.updateProjectionMatrix();
    fold.setGrid(grid);
    renderer.render(scene,camera);
    dirty=false;
  }
  function request(){
    dirty=true;
    if(!frame&&!lost&&!document.hidden)frame=requestAnimationFrame(step);
  }
  function step(now){
    frame=0;
    if(document.hidden||lost)return;
    if(playing){
      if(last)p=Math.min(1,p+Math.min(64,now-last)/13500);
      last=now;geometryDirty=true;
      if(p===1)play(false);
    }
    if(geometryDirty||dirty)display();
    if(playing&&!frame)frame=requestAnimationFrame(step);
  }
  function play(on){
    playing=on;
    if(on&&p>=1){p=0;geometryDirty=true}
    last=0;
    $('run').textContent=on?t('暫停','Pause'):t('播放','Play');
    if(on)request();
  }
  function sync(){
    for(const [id,v]of [['grid',grid],['lock',frozen],['edge',edge]])$(id).setAttribute('aria-pressed',String(v));
    $('hint').hidden=frozen;
    $('explain').textContent=frozen?
      t('鏡頭停在目前的距離。繼續展開，圓盤會長到畫面之外。再按一次「固定鏡頭」即可看見全貌。','The camera stays here. As the disk grows it can fill the frame. Unlock the camera to fit it again.'):
      grid?t('金色線是接觸處。藍色網格顯示球面與圓盤如何在同一圈頂點相接。','Gold marks the contact ring. The blue grid shows how one mesh joins the disk to the sphere.'):
      edge?t('從側面看，圓盤只剩一條線。最後一圈落下時，行星也會消失在這條線裡。','Edge-on, the disk becomes a line. The last bit of the planet vanishes into it.'):
      t('接觸的一點逐漸擴成圓盤。試著固定鏡頭，看看跟拍時藏起了多少變化。','One point of contact grows into a disk. Lock the camera to see how much a pullback hides.');
    request();
  }

  input.oninput=()=>{play(false);p=Number(input.value)/1000;geometryDirty=true;request()};
  $('run').onclick=()=>{play(!playing)};
  $('reset').onclick=()=>{
    play(false);p=0;grid=edge=frozen=false;el=.465;az=.32;geometryDirty=true;sync();
  };
  $('grid').onclick=()=>{grid=!grid;sync()};
  $('lock').onclick=()=>{frozen=!frozen;sync()};
  $('edge').onclick=()=>{
    edge=!edge;
    if(edge){prevElevation=el;el=.012}else el=prevElevation;
    sync();
  };
  function orbit(dx,dy){

    if(edge){edge=false;sync()}
    az-=dx;el=clamp(el+dy,.012,1.55);request();
  }
  let drag;
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(!drag||!canvas.hasPointerCapture(e.pointerId))return;
    orbit((e.clientX-drag[0])*.008,(e.clientY-drag[1])*.007);
    drag=[e.clientX,e.clientY];
  };
  canvas.onlostpointercapture=()=>{drag=null};
  canvas.onkeydown=e=>{
    const delta={ArrowRight:[-.12,0],ArrowLeft:[.12,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];
    if(delta){e.preventDefault();orbit(...delta)}
  };
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();lost=true;play(false);$('error').hidden=false;
    $('error').textContent=t('正在恢復畫面','Restoring graphics');
  });
  canvas.addEventListener('webglcontextrestored',()=>{lost=false;$('error').hidden=true;geometryDirty=true;resize()});
  const observer=new ResizeObserver(resize);observer.observe(stage);
  document.addEventListener('visibilitychange',()=>{last=0;if(!document.hidden)request()});
  window.addEventListener('pagehide',event=>{
    if(event.persisted)return;
    observer.disconnect();
    cancelAnimationFrame(frame);
    fold.dispose();starGeometry.dispose();starShader.dispose();renderer.dispose();
  });
  motion.addEventListener('change',()=>{if(motion.matches)play(false)});
  sync();resize();
}

import * as THREE from 'three';
import {createFold} from './mesh.js';
import {dimensions,materialRing} from './model.js';
import {bindCard,captureScene,paintCard} from './postcard.js';
import {EDGE_ANGLE,edgeDrag,returnAngle,viewFromURL,viewHash,shareURL} from './view.js';
import {en,locale,setLanguage,t} from '../src/locale.js';

const $=id=>document.getElementById(id);

// The public and offline editions never transmit events.
const send=()=>{};
const via=location.hostname==='willycheng-dev.github.io'?'pages':'github';
$('cinema').href=$('watch').href='https://solar-fold.ywcheng.chatgpt.site/?lang='+locale+'&utm_source='+via+'&utm_content=lab';
if(!en){
  document.title='降維實驗室 · 太陽系成畫';
  for(const [id,text] of Object.entries({
    title:'降維實驗室',one:'單一網格',lead:'拉動滑桿，讓同一張網格展開到原直徑的 24 倍。',
    photoText:'明信片',cardTitle:'視角明信片',cardNote:'複製連結，或用另一部裝置掃描圖碼，就能接著玩。',
    saveCard:'儲存 PNG',copyCard:'複製連結',shareCard:'分享',keep:'☆ 在 GitHub 收藏',
    volume:'已攤平的體積',run:'播放',reset:'重設',grid:'赤道',lock:'固定鏡頭',edge:'側視',
    diameter:'圓盤直徑 ÷ 原球直徑',hint:'拖曳旋轉視角',watch:'看短片',language:'EN',code:'看幾何原理 ↗',shareLabel:'分享'
  }))$(id).textContent=text;
  $('cinema').querySelector('span').textContent='太陽系成畫';
  $('scene').setAttribute('aria-label','拖曳或用方向鍵旋轉行星');
  $('language').lang='en';
  $('code').href=$('code').href.replace('geometry.md','geometry.zh-TW.md');
  $('preview').setAttribute('alt','視角明信片與重新開啟這個畫面的 QR Code');
  $('closeCard').setAttribute('aria-label','關閉');
}
$('language').title=t('Switch to English','切換為繁體中文');
$('language').setAttribute('aria-label',$('language').title);
$('language').onclick=()=>setLanguage(en?'zh-TW':'en');
$('postcard').title=t('製作視角明信片','Create a postcard');
$('postcard').setAttribute('aria-label',$('postcard').title);
$('source').title=t('在 GitHub 查看實驗室原始碼','Explore the source on GitHub');
// A laptop can expose touch points while its primary input is a mouse.
const touchShare=matchMedia('(pointer:coarse)').matches&&!!navigator.share;
if(!touchShare)$('shareLabel').textContent=t('複製連結','Copy link');
$('shareView').title=t('分享目前視角','Share this view');
$('shareView').setAttribute('aria-label',$('shareView').title);
const input=$('fraction'),canvas=$('scene'),stage=$('theatre');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(v,lo,hi)=>Math.min(Math.max(v,lo),hi);
const initial=viewFromURL(location.href);
const blankMessage=t('無法啟動 3D。你仍可觀看短片，或在支援 WebGL 2 的瀏覽器開啟。','3D is unavailable. Watch the film or try a browser with WebGL 2.');
let renderer;
try{renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})}
catch{
  $('error').hidden=false;
  $('error').textContent=blankMessage;
  const still=document.createElement('img');
  still.src=stage.dataset.still;
  still.alt=t('金色赤道還在球面上，底下的圓盤正向外攤開。','The gold equator is still on the sphere while the disk spreads below it.');
  canvas.replaceWith(still);
  document.body.classList.add('flat');
  $('explain').textContent=t('下方提供推導、程式碼和電影。','The math, source and film are still available.');
  $('postcard').hidden=true;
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

  let {p,az,grid,edge}=initial,el=edge ? EDGE_ANGLE : initial.elevation;
  let anchor=initial.lock,frozen=!!anchor,previousURL;
  let explored=false,detail=!!initial.detail;
  const closeup=$('detail');
  function updateDetailButton(){
    // The saved view can stay close while the visitor finishes the fold.
    // Do not put a second overlay over the completion link.
    const done=explored&&p===1;
    const value=done?'done':String(detail)+'/'+grid+'/'+edge+'/'+frozen;
    if(closeup.dataset.state===value)return;
    closeup.dataset.state=value;
    $('keep').hidden=!done;
    closeup.hidden=!grid||edge||frozen||done;
    closeup.setAttribute('aria-pressed',String(detail));
    const label=detail?t('看全景','Full view'):t('放大接縫','Close-up');
    closeup.querySelector('span').textContent=label;
    closeup.setAttribute('aria-label',label);
    closeup.title=label;
  }
  const getView=()=>({p,az,elevation:edge?prevElevation:el,grid,edge,detail,lock:anchor});
  let playing=false,last=0,frame=0,lost=false,dirty=true,geometryDirty=true;
  let dims,aspect=1,prevElevation=returnAngle(initial.elevation);
  function composition(d,angle=el,frameAspect=aspect){
    // Keep the sphere large at contact. Retreat gradually to fit the final
    // disk. Both camera modes use the same orthographic lens.
    const top=(1-d.cut)*Math.cos(angle);
    const bottom=d.radius*Math.abs(Math.sin(angle));
    const above=Math.max(top+.32*(1-d.p),bottom);
    const coverage=.57+.37*Math.sqrt(d.p);
    const halfWidth=Math.max(1.34,d.radius/coverage);
    return {size:Math.max(halfWidth/frameAspect,(above+bottom)*.58/coverage,1.63),centre:(above-bottom)*.49};
  }
  function resize(){
    const w=stage.clientWidth,h=stage.clientHeight;
    if(!w||!h)return;
    aspect=w/h;
    const density=Math.min(devicePixelRatio,2,Math.sqrt(2350000/(w*h)));
    renderer.setPixelRatio(density);renderer.setSize(w,h,false);
    starShader.uniforms.dpr.value=density;
    fold.mesh.material.uniforms.density.value=clamp(density,1,2);
    request();
  }
  function positionCamera(lens,frameAspect){
    const fit=anchor?composition(dimensions(anchor.p),anchor.el,frameAspect):composition(dims,el,frameAspect);
    if(detail){
      // At 50% the normal framing spans nearly sixteen radii. Fit the
      // material ring and seam together while keeping the polar axis.
      // Follow their expansion again once the equator lands on the disk.
      const gold=materialRing(dims);
      const extent=Math.max(1.08,Math.min(dims.radius,dims.lip),gold.radius);
      const halfHeight=extent*Math.sin(el);
      const top=Math.max((1-dims.cut)*Math.cos(el),halfHeight);
      const mid=(top-halfHeight)*.5;
      const span=Math.max(extent*1.23/frameAspect,.72*(top+halfHeight),1.03);
      const mix=THREE.MathUtils.smoothstep(dims.p,.09,.24)*(1-THREE.MathUtils.smoothstep(dims.p,.77,1));
      fit.size=THREE.MathUtils.lerp(fit.size,Math.min(fit.size,span),mix);
      fit.centre=THREE.MathUtils.lerp(fit.centre,mid,mix);
    }
    const span=fit.size;
    lens.top=span;lens.bottom=-span;lens.left=-frameAspect*span;lens.right=frameAspect*span;
    lens.position.set(90*Math.cos(el)*Math.sin(az),90*Math.sin(el),90*Math.cos(el)*Math.cos(az));
    lens.lookAt(0,0,0);
    lens.translateY(fit.centre);
    lens.updateProjectionMatrix();
  }
  function display(){
    if(geometryDirty){
      dims=fold.update(p);
      $('percent').value=(100*p).toFixed(1).replace(/\.0$/,'')+'%';
      input.value=Math.round(p*1000);
      input.setAttribute('aria-valuetext',$('percent').value);
      $('ratio').value=dims.radius.toFixed(2)+'×';
      updateDetailButton();
      geometryDirty=false;
    }
    // Store the lock as a pose. The receiving screen can have an entirely
    // different shape, so pixel sizes would reproduce the wrong field of view.
    positionCamera(camera,aspect);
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
      if(p===1){play(false);remember()}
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
    if(!grid||edge||frozen)detail=false;
    updateDetailButton();
    for(const [id,v]of [['grid',grid],['lock',frozen],['edge',edge]])$(id).setAttribute('aria-pressed',String(v));
    $('hint').hidden=frozen;
    $('explain').textContent=frozen?
      t('鏡頭停在目前的距離。繼續展開，圓盤會長到畫面之外。再按一次「固定鏡頭」即可看見全貌。','The camera stays here. As the disk grows it can fill the frame. Unlock the camera to fit it again.'):
      grid&&!edge?t('金線是赤道。進度到一半時，它會碰到白色接縫，再向外攤開。','Gold marks the equator. It meets the white seam at 50%, then spreads across the disk.'):
      edge?t('從側面看，圓盤只剩一條線。最後一圈落下時，行星也會消失在這條線裡。','Edge-on, the disk becomes a line. The last bit of the planet vanishes into it.'):
      t('打開「赤道」，看金線如何在 50% 時越過接縫。','Turn on Equator. Follow the gold line as it crosses the fold at 50%.');
    request();
  }
  // Pause on the selected frame. Only the share action creates a clean URL.
  // A language change keeps incoming attribution on the local page.
  $('language').onclick=()=>setLanguage(en?'zh-TW':'en',{},viewHash(getView()));
  const shareButton=$('shareView'),status=$('viewStatus');
  let messageTimer,urlTimer;
  function remember(){
    if(playing||location.protocol==='file:')return;
    const hash=viewHash(getView());
    if(previousURL===hash)return;
    try{history.replaceState(history.state,'',hash);previousURL=hash}catch{}
  }
  function notice(label,url){
    clearTimeout(messageTimer);status.hidden=false;status.textContent=label;
    if(url){
      const field=document.createElement('input');
      field.setAttribute('aria-label',t('視角連結','View link'));
      field.readOnly=true;field.value=url;status.append(field);
      field.focus();field.select();
    }else messageTimer=setTimeout(()=>{status.hidden=true},3000);
  }
  shareButton.disabled=false;
  let sharePending=false;
  shareButton.onclick=async()=>{
    if(sharePending)return;
    play(false);remember();
    const url=shareURL(getView(),locale);
    const title=t('太陽系成畫・降維實驗室','Solar Fold · Fold Lab');
    if(touchShare){
      sharePending=true;
      try{await navigator.share({title,url});send('share');return}
      catch(error){if(error.name==='AbortError')return}
      finally{sharePending=false}
    }
    try{
      await navigator.clipboard.writeText(url);
      notice(t('已複製目前視角的連結','View link copied'));send('share');
    }catch{notice(t('複製下方連結，分享這個視角','Copy this link to share the view'),url)}
  };
  $('postcard').disabled=false;
  bindCard({
    open:$('postcard'),dialog:$('cardDialog'),preview:$('preview'),save:$('saveCard'),
    share:$('shareCard'),copy:$('copyCard'),status:$('cardStatus'),zh:!en,onSave:send,
    getURL:()=>{
      play(false);remember();
      return shareURL(getView(),locale,'postcard');
    },
    render:(preview,url)=>{
      if(geometryDirty||dirty)display();
      const lens=camera.clone();
      positionCamera(lens,1);
      const shot=captureScene(renderer,scene,lens);
      const percent=$('percent').value;
      paintCard(preview,shot,{zh:!en,percent,ratio:$('ratio').value,
        url,grid,edge,detail,locked:frozen});
      return percent;
    }
  });
  function adjust(){
    send('adjust');status.hidden=true;
    clearTimeout(urlTimer);urlTimer=setTimeout(remember,220);
  }
  input.oninput=()=>{explored=true;adjust();play(false);p=Number(input.value)/1000;geometryDirty=true;request()};
  $('run').onclick=()=>{explored=true;adjust();play(!playing)};
  $('reset').onclick=()=>{
    adjust();play(false);explored=false;p=0;anchor=null;grid=edge=frozen=false;el=.465;az=.32;geometryDirty=true;sync();
  };
  closeup.onclick=()=>{adjust();detail=!detail;sync()};
  $('grid').onclick=()=>{adjust();grid=!grid;sync()};
  $('lock').onclick=()=>{adjust();frozen=!frozen;anchor=frozen?{p,el}:null;sync()};
  $('edge').onclick=()=>{
    adjust();edge=!edge;
    if(edge){prevElevation=returnAngle(el);el=EDGE_ANGLE}else el=prevElevation;
    sync();
  };
  function orbit(dx,dy){
    adjust();
    az-=dx;
    // A horizontal drag or ArrowLeft/Right should keep the edge-on latch.
    // A real upward tilt is an intentional return to free orbit.
    if(edge&&dy<=0){request();return}
    if(edge){edge=false;sync()}
    el=clamp(el+dy,EDGE_ANGLE,1.55);request();
  }
  let drag;
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    drag={x:e.clientX,y:e.clientY,lift:0};canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(!drag||!canvas.hasPointerCapture(e.pointerId))return;
    const dx=e.clientX-drag.x;
    let dy=(e.clientY-drag.y)*.007;
    if(edge){
      const motion=edgeDrag(dx,e.clientY-drag.y,drag.lift);
      drag.lift=motion.lift;
      dy=motion.tilt;
    }
    if(dx||dy)orbit(dx*.008,dy);
    drag.x=e.clientX;drag.y=e.clientY;
  };
  canvas.onlostpointercapture=()=>{drag=null};
  canvas.onkeydown=e=>{
    const delta={ArrowRight:[-.12,0],ArrowLeft:[.12,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];
    if(delta){e.preventDefault();orbit(...delta)}
  };
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();lost=true;shareButton.disabled=$('postcard').disabled=true;play(false);
    cancelAnimationFrame(frame);frame=0;$('error').hidden=false;
    $('error').textContent=t('正在恢復畫面','Restoring graphics');
  });
  canvas.addEventListener('webglcontextrestored',()=>{lost=false;shareButton.disabled=$('postcard').disabled=false;$('error').hidden=true;geometryDirty=true;resize()});
  // Two shared links may differ only in the fragment. Browsers reuse the
  // document for that navigation, so restore the pose without a reload.
  window.addEventListener('hashchange',()=>{
    const next=viewFromURL(location.href);
    play(false);explored=false;previousURL=undefined;
    clearTimeout(urlTimer);status.hidden=true;
    p=next.p;az=next.az;grid=next.grid;edge=next.edge;detail=!!next.detail;
    prevElevation=returnAngle(next.elevation);el=edge ? EDGE_ANGLE : next.elevation;
    anchor=next.lock;frozen=!!anchor;geometryDirty=true;
    sync();
  });
  const observer=new ResizeObserver(resize);observer.observe(stage);
  document.addEventListener('visibilitychange',()=>{last=0;if(!document.hidden)request()});
  window.addEventListener('pagehide',event=>{
    if(event.persisted)return;
    clearTimeout(urlTimer);clearTimeout(messageTimer);observer.disconnect();
    cancelAnimationFrame(frame);
    fold.dispose();starGeometry.dispose();starShader.dispose();renderer.dispose();
  });
  motion.addEventListener('change',()=>{if(motion.matches)play(false)});
  sync();resize();send('lab');
}

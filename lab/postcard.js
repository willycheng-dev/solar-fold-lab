import qr from 'qrcode-generator';
import * as THREE from 'three';

const ink='#fff6e6',peach='#ffbd8a';
const type='"Georgia","Times New Roman","PMingLiU","Noto Serif TC",serif';

// Snapshot only the WebGL scene. No UI, profile, DOM text, cookies or other
// browser data are sent to a service. Rendering never resizes the live stage.
export function captureScene(renderer, scene, camera, size=1080){
  const shot=document.createElement('canvas');
  shot.width=shot.height=size;
  const target=new THREE.WebGLRenderTarget(size,size,{samples:Math.min(4,renderer.capabilities.maxSamples),colorSpace:THREE.SRGBColorSpace});
  const pixels=new Uint8Array(size*size*4),prev=renderer.getRenderTarget();
  try{
    renderer.setRenderTarget(target);
    renderer.render(scene,camera);
    renderer.readRenderTargetPixels(target,0,0,size,size,pixels);
  }finally{
    renderer.setRenderTarget(prev);target.dispose();
  }
  const ctx=shot.getContext('2d'),raster=ctx.createImageData(size,size);
  for(let row=0;row<size;row++){
    const src=(size-1-row)*size*4;
    raster.data.set(pixels.subarray(src,src+size*4),row*size*4);
  }
  ctx.putImageData(raster,0,0);
  return shot;
}

function matrix(ctx,url){
  const code=qr(0,'M');
  code.addData(url,'Byte');code.make();
  const n=code.getModuleCount(),q=Math.floor(252/(n+8)),side=(n+8)*q;
  const left=1080-68-side,top=Math.round(1168-side/2);
  ctx.fillStyle=ink;ctx.fillRect(left,top,side,side);
  ctx.fillStyle='#080e18';
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    if(code.isDark(y,x))ctx.fillRect(left+(x+4)*q,top+(y+4)*q,q,q);
  }
}

export function paintCard(canvas,shot,{zh,percent,ratio,url,grid,edge,locked}){
  canvas.width=1080;canvas.height=1350;
  const c=canvas.getContext('2d');
  const bg=c.createRadialGradient(485,565,70,515,561,810);
  bg.addColorStop(0,'#17304b');bg.addColorStop(.57,'#0a1423');bg.addColorStop(1,'#050810');
  c.fillStyle=bg;c.fillRect(0,0,1080,1350);
  c.drawImage(shot,0,18);
  // Keep the name legible even when a camera lock pushes a planet off frame.
  const wash=c.createLinearGradient(0,0,0,1100);
  wash.addColorStop(0,'#050911');wash.addColorStop(.13,'#050911db');wash.addColorStop(.28,'#05091100');
  wash.addColorStop(.72,'#05091100');wash.addColorStop(.94,'#060a12');wash.addColorStop(1,'#060a12');
  c.fillStyle=wash;c.fillRect(0,0,1080,1350);
  const line=(text,x,y,font,color=ink,align='left',width=930)=>{
    c.fillStyle=color;c.font=font;c.textAlign=align;c.fillText(text,x,y,width)
  };
  const sans='system-ui, "Microsoft JhengHei", sans-serif';
  line('S O L A R   F O L D    /    L A B',66,82,'600 25px '+sans,peach);
  const mode=[grid&&(zh?'赤道':'EQUATOR'),edge&&(zh?'側視':'EDGE-ON'),locked&&(zh?'固定鏡頭':'LOCKED')].filter(Boolean).join('  ·  ');
  line(mode||'T H R E E . J S',1013,82,'500 23px '+sans,'#c7dcf3','right',475);
  line(zh?'太陽系成畫':'A planet unfolds',62,184,(zh?'600 78px ':'normal 87px ')+type);
  c.fillStyle='#7197ab80';c.fillRect(68,1003,944,2);
  line(zh?'已攤平的體積':'Volume folded',68,1073,'500 29px '+sans,'#c9d6e6');
  line(zh?'圓盤與行星的直徑比':'Disk / planet diameter',398,1073,'500 29px '+sans,'#c9d6e6','left',336);
  line(percent,64,1172,'normal 84px '+type,ink,'left',296);
  line(ratio,394,1172,'normal 84px '+type,peach,'left',315);
  line(zh?'掃描後，接著轉動這顆行星。':'Scan to explore this view.',68,1242,'500 31px '+sans,ink,'left',670);
  line('github.com/willycheng-dev/solar-fold-lab',68,1294,'400 26px '+sans,'#aebed2','left',680);
  matrix(c,url);
}

// The Web Share API does not support file sharing on every platform. The
// downloadable PNG is always available, including in the offline build.
export function bindCard({open,dialog,preview,save,share,status,render,zh,onSave}){
  let objectURL,file,generation=0;
  const clear=()=>{
    if(objectURL)URL.revokeObjectURL(objectURL);
    objectURL=file=null;
    save.removeAttribute('href');share.hidden=true;status.textContent='';generation++;
  };
  open.onclick=()=>{
    clear();const id=generation;
    preview.hidden=false;
    try{
      const pct=render(preview);
      const filename='Solar-Fold-'+pct.replace('%','pct')+'.png';
      dialog.showModal();
      preview.toBlob(blob=>{
        if(id!==generation||!dialog.open)return;
        if(!blob){status.textContent=zh?'無法儲存圖片，請改用連結。':'Unable to save the image. Use the link instead.';return}
        objectURL=URL.createObjectURL(blob);save.download=filename;save.href=objectURL;
        if(typeof File==='undefined'||!navigator.share||!navigator.canShare)return;
        file=new File([blob],filename,{type:'image/png'});
        try{share.hidden=!navigator.canShare({files:[file]})}catch{share.hidden=true}
      },'image/png');
    }catch{
      preview.hidden=true;status.textContent=zh?'這部裝置無法產生圖片，請改用分享連結。':'Use the view link instead. Image capture is unavailable on this device.';
      if(!dialog.open)dialog.showModal();
    }
  };
  share.onclick=async()=>{
    if(!file)return;
    try{await navigator.share({files:[file]});onSave('share')}
    catch(e){if(e.name!=='AbortError')status.textContent=zh?'請先儲存圖片再分享。':'Save the image first, then share it.'}
  };
  save.onclick=()=>{if(objectURL)onSave('card')};
  dialog.addEventListener('close',clear);
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  window.addEventListener('pagehide',event=>{if(!event.persisted)clear()});
}

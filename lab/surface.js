import * as THREE from 'three';

// Coordinates on the sheet and the cap meet at the same latitude. Use
// object space for the pigment so a camera move never slides the pattern.
export function material(){
  return new THREE.ShaderMaterial({
    side:THREE.DoubleSide,
    uniforms:{density:{value:1},grid:{value:0},extent:{value:1},lip:{value:0},cut:{value:-1}},
    vertexShader:`
      varying vec3 vPos;
      varying vec3 vEye,vUp,vNormal;
      uniform float cut;
      varying vec2 vUV;
      void main(){
        vUV=uv;
        vPos=position;
        vec4 point=modelViewMatrix*vec4(position,1.);
        vEye=isOrthographic?vec3(0.,0.,1.):-point.xyz;
        vUp=normalMatrix*vec3(0.,1.,0.);
        vNormal=normalMatrix*(position+vec3(0.,cut,0.));
        gl_Position=projectionMatrix*point;
      }`,
    fragmentShader:`
      varying vec3 vPos;
      varying vec2 vUV;
      uniform float density,grid,extent,lip,cut;
      varying vec3 vEye,vUp,vNormal;
      float hash(vec3 p){
        p=fract(p*vec3(.1031,.11369,.13787));
        p+=dot(p,p.yzx+19.19);
        return fract((p.x+p.y)*p.z);
      }
      float noise3(vec3 p){
        vec3 i=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        vec2 a=mix(vec2(hash(i),hash(i+vec3(0,0,1))),vec2(hash(i+vec3(1,0,0)),hash(i+vec3(1,0,1))),f.x);
        vec2 b=mix(vec2(hash(i+vec3(0,1,0)),hash(i+vec3(0,1,1))),vec2(hash(i+vec3(1,1,0)),hash(i+1.)),f.x);
        vec2 c=mix(a,b,f.y);
        return mix(c.x,c.y,f.z);
      }
      float fbm(vec3 p){
        float a=.5,s=0.;
        for(int i=0;i<5;i++){
          s+=a*noise3(p);
          p=vec3(p.y-p.z*.17,p.z+p.x*.19,p.x-p.y*.11)*2.08+vec3(3.9,2,7.3);
          a*=.52;
        }
        return s;
      }
      float line(float v){
        float w=max(.0001,fwidth(v));
        return (1.-smoothstep(.09,.97,abs(fract(v-.5)-.5)/w))*(1.-smoothstep(.35,1.,w));
      }
      void main(){
        float angle=vUV.x*6.2831853;
        float plate=1.-step(0.,vUV.y);
        float lat=mix(cos(acos(clamp(cut,-1.,1.))*(1.-vUV.y)),cut+vUV.y*(1.+cut),plate);
        float r=length(vPos.xz);
        float radial=r/max(extent,.00001);
        vec3 unit=vec3(sin(angle),0.,cos(angle))*sqrt(max(0.,1.-lat*lat))+vec3(0.,lat,0.);
        vec3 eye=normalize(vEye);
        vec3 light=normalize(mat3(viewMatrix)*vec3(-.58,.68,.44));
        vec3 n=normalize(mix(vNormal,vUp,plate)+vec3(0.,.000001,0.));
        vec3 warp=unit*vec3(3.,4.1,3.);
        float field=fbm(warp);
        float ridge=fbm(warp*1.8+field*3.2);
        float grain=fbm(warp*57.);
        vec3 sea=mix(vec3(.003,.017,.08),vec3(.012,.28,.38),smoothstep(.21,.68,field));
        float coast=smoothstep(.566,.578,field+ridge*.065);
        vec3 land=mix(vec3(.025,.1,.058),vec3(.66,.52,.28),smoothstep(.33,.69,ridge));
        vec3 rock=mix(sea,land,coast);
        float cloud=fbm(unit*vec3(5.,14.,5.)+vec3(field*2.6,1.,ridge*2.1));
        rock=mix(rock,vec3(.73,.84,.9),smoothstep(.45,.72,cloud+grain*.062));
        float sun=dot(n,light);
        float glint=pow(max(0.,dot(normalize(light+eye),n)),52.);
        float limb=pow(max(0.,1.-abs(dot(n,eye))),3.);
        vec3 cap=rock*(.083+1.34*max(0.,sun))*(.66+.64*grain)
          +vec3(.48,.7,.9)*glint*(1.-coast)*.46
          +vec3(.047,.27,.61)*limb*(.32+.88*max(0.,sun+.35));
        // Stone and ocean arrive at the shoreline. Deeper bands use
        // stretched 3D noise to keep the radial pattern seamless.
        float t=clamp((r-lip)/max(.0001,extent-lip),0.,1.);
        vec3 ring=vec3(sin(angle)*3.1, t*36., cos(angle)*3.1);
        float streak=fbm(ring+vec3(field*.89,0.,0.));
        float q=t+.038*(streak-.5);
        vec3 sheet=mix(vec3(1.,.64,.2),vec3(.68,.087,.016),smoothstep(.0,.36,q));
        sheet=mix(sheet,vec3(.12,.035,.024),smoothstep(.33,.56,q));
        sheet=mix(sheet,vec3(.55,.38,.17),smoothstep(.55,.59,q));
        sheet=mix(sheet,vec3(.018,.142,.244),smoothstep(.64,.69,q));
        sheet=mix(sheet,vec3(.14,.55,.67),smoothstep(.80,.867,q));
        sheet=mix(sheet,vec3(.008,.044,.138),smoothstep(.883,.92,q));
        sheet*=.38+2.2*streak*streak;
        sheet+=vec3(.04,.14,.23)*smoothstep(.972,.995,q);
        sheet=mix(rock*.83,sheet,smoothstep(0.,.1,t));
        float joint=exp(-abs(r-lip)*29./max(.75,extent*.15))*plate;
        vec3 colour=mix(cap,sheet,plate)+vec3(.62,.82,1.)*joint;
        // Follow the original surface latitude, not the moving vertex rows.
        // At p=0.5 latitude zero reaches the shared contact ring; it then
        // travels outwards on the disk while the ring contracts.
        float latitude=asin(clamp(lat,-1.,1.))/3.14159265;
        float gridLine=max(line(vUV.x*24.),line(latitude*12.));
        // Maintain a legible material trace on high density screens.
        float equator=1.-smoothstep(1.25*density,1.25*density+1.,abs(lat)/max(fwidth(lat),.00001));
        float contact=(1.-smoothstep(.43*density,.43*density+.95,abs(vUV.y)/max(fwidth(vUV.y),.00001)));
        vec3 guide=colour*.32+vec3(.002,.008,.025)+gridLine*vec3(.32,.64,1.);
        guide=mix(guide,vec3(.8,.93,1.),contact);
        guide=mix(guide,vec3(1.,.54,.032),equator);
        colour=mix(colour,guide,grid);
        // A nearly grazing disk still needs a readable subpixel rim.
        float grazing=1.-smoothstep(.003,.03,abs(dot(normalize(vUp),eye)));
        colour+=vec3(.22,.49,.83)*grazing*plate*(.55+.45*radial);
        gl_FragColor=vec4(colour,1.);
        #include <colorspace_fragment>
      }`
  });
}

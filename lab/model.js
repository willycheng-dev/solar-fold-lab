// A small version of the film's Earth spreading law. All lengths are
// measured in units of the original sphere radius. No assets or WebGL needed.
const clamp=x=>Math.max(0,Math.min(1,x));
function step(a,b,x){
  const t=clamp((x-a)/(b-a));
  return t*t*(3-2*t);
}
export function dimensions(fraction) {
  if(!Number.isFinite(fraction))throw RangeError('Volume fraction must be finite.');
  const p=clamp(fraction);
  // Cap height H satisfies H²(3-H)/4 = p. The monotone branch of
  // that cubic gives the latitude of first contact on a unit sphere.
  const cut=p<=0?-1:p>=1?1:-2*Math.sin(Math.asin(1-2*p)/3);
  const aperture=Math.sqrt(Math.max(0,1-cut*cut));
  const late=Math.max(0,(p-.18)/(1-.18));
  const spread=12.3*p+11.7*late*late;
  const radius=Math.hypot(spread,1.15*(1-step(.06,.42,p))*aperture);
  const lip=Math.min(radius*.9,aperture*(.82+.22*step(.01,.095,p)));
  return {cut,radius,lip,p};
}

function checkDimensions(d){
  if(!d||!Number.isFinite(d.cut)||Math.abs(d.cut)>1||
      !Number.isFinite(d.radius)||!Number.isFinite(d.lip)||d.radius<d.lip||d.lip<0||
      !Number.isFinite(d.p)||d.p<0||d.p>1)throw RangeError('Expected a valid dimensions() result.');
}

// Invert the material latitude used by surface.js. This is a coordinate
// on the original unit sphere, independent of the fixed topology.
export function materialRing(d,latitude=0) {
  if(!Number.isFinite(latitude)||Math.abs(latitude)>1)throw RangeError('Latitude must be a unit-sphere height.');
  checkDimensions(d);
  const a=Math.acos(d.cut);
  const t=latitude===d.cut?0:latitude<d.cut?(latitude-d.cut)/(1+d.cut):1-Math.acos(latitude)/a;
  const [radius,y]=meridian(d,t);
  return {t,radius,y};
}

// map(t) traces a meridian from the rim of the flattened material to
// the north pole. The join at t=0 always lies on the plane y=0.
// Shared (r,y,latitude) on both sides keeps the seam closed under scrubbing.
export function meridian(d,t) {
  checkDimensions(d);
  if(!Number.isFinite(t))throw RangeError('Mesh row must be finite.');
  const {cut,radius,lip,p}=d;
  // Avoid extrapolating an invalid latitude. Snap the pole if a caller
  // supplied a row by repeated addition instead of dividing two integers.
  if(t<=-1)return [radius,0,-1];
  if(t>=1-8*Number.EPSILON)return [0,1-cut,1];
  if(t===0)return [lip,0,cut];
  if(t<0){
    const u=1+t;
    return [radius-(radius-lip)*u,0,cut-(1+cut)*(1-u)];
  }
  const phi=Math.acos(cut)*(1-t);
  const lat=Math.cos(phi);
  const rise=Math.max(0,lat-cut);
  const width=Math.min(.24,1-cut);
  const blend=width?step(0,width,rise):1;
  const bend=step(0,.004,p)*(1-step(.91,1,p));
  const r=lip-(Math.min(.08,lip*.25))*(1-Math.exp(-rise*17));
  const y=rise*(1-bend*Math.exp(-rise/.044));
  // Before impact retain the exact sphere. Ramp in the neck as the
  // cap acquires volume, while always meeting the same seam radius.
  const radial=Math.sin(phi);
  const free=radial+(lip-Math.sqrt(Math.max(0,1-cut*cut)))*(1-blend);
  const neck=r*(1-blend)+radial*blend;
  return [Math.max(0,free+(neck-free)*bend),y,lat];
}

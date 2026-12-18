import * as THREE from 'three';
import {dimensions, meridian} from './model.js';
import {material} from './surface.js';

// All rows live in one indexed buffer. The last column duplicates the
// first to keep the guide grid continuous across its longitude seam.
export function createFold(segments=240,rows=88){
  if(!Number.isSafeInteger(segments)||segments<3||!Number.isSafeInteger(rows)||rows<1)
    throw RangeError('Use at least three segments and one row per side.');
  const stride=segments+1, count=stride*(2*rows+1);
  const positions=new Float32Array(count*3);
  const coordinates=new Float32Array(count*2);
  const indices=[];
  const sine=[],cosine=[];
  for(let i=0;i<=segments;i++){
    const a=2*Math.PI*i/segments;
    sine[i]=i===segments?0:Math.sin(a);
    cosine[i]=i===segments?1:Math.cos(a);
  }
  for(let j=0;j<=rows*2;j++)for(let i=0;i<=segments;i++){
    const k=j*stride+i;
    coordinates[2*k]=i/segments;
    coordinates[2*k+1]=j/rows-1;
    if(i<segments&&j<2*rows)indices.push(k,k+1,k+stride,k+1,k+stride+1,k+stride);
  }
  const geometry=new THREE.BufferGeometry();
  const position=new THREE.BufferAttribute(positions,3).setUsage(THREE.DynamicDrawUsage);
  geometry.setIndex(indices);
  geometry.setAttribute('position',position);
  geometry.setAttribute('uv',new THREE.BufferAttribute(coordinates,2));
  geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(),24);
  const shader=material(),mesh=new THREE.Mesh(geometry,shader);
  function update(fraction){
    const dims=dimensions(fraction);
    shader.uniforms.cut.value=dims.cut;
    shader.uniforms.extent.value=dims.radius;
    shader.uniforms.lip.value=dims.lip;
    for(let j=0;j<=2*rows;j++){
      const [r,y]=meridian(dims,j/rows-1);
      let k=3*j*stride;
      for(let i=0;i<=segments;i++){
        positions[k++]=r*sine[i];
        positions[k++]=y;
        positions[k++]=r*cosine[i];
      }
    }
    position.needsUpdate=true;
    return dims;
  }
  return {mesh,update,setGrid(value){shader.uniforms.grid.value=value?1:0},
    dispose(){geometry.dispose();shader.dispose()}};
}

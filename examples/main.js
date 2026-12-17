import * as THREE from 'three';
import {createFold} from '../lab/mesh.js';

const canvas = document.querySelector('canvas');
const slider = document.querySelector('input');
const renderer = new THREE.WebGLRenderer({canvas, antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setClearColor(0x080e17);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 300);
const fold = createFold();
scene.add(fold.mesh);

function draw() {
  const {clientWidth:w, clientHeight:h} = canvas;
  if (!w || !h) return;
  const {radius, cut} = fold.update(slider.valueAsNumber / 100);
  document.querySelector('output').value = slider.value + '%';
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const aim = (1 - cut) * 0.4;
  const distance = 4.6 * Math.max(1.2, radius, radius / camera.aspect, 1 / camera.aspect);
  camera.far = distance * 2 + 10;
  camera.position.set(0, aim + distance * 0.5, distance);
  camera.lookAt(0, aim, 0);
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
}
new ResizeObserver(draw).observe(canvas.parentElement);
slider.addEventListener('input', draw);
draw();

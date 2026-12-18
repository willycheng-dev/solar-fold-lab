import * as THREE from 'three';
import {en,locale} from '../src/locale.js';
import {createFold} from '../lab/mesh.js';

const canvas = document.querySelector('canvas');
const slider = document.querySelector('input');
const back = document.querySelector('a');
back.href = '../?lang=' + locale;
if (!en) {
  document.title = '太陽系成畫 · 極簡範例';
  document.querySelector('span').textContent = '已攤平的體積';
  canvas.setAttribute('aria-label', '一顆行星與平面接觸');
  back.textContent = '開啟降維實驗室';
}
if (!canvas.getContext('webgl2', { antialias:true })) {
  const error = document.querySelector('p');
  error.textContent = en ? 'This example requires WebGL 2.' : '此範例需要 WebGL 2。';
  canvas.hidden = slider.disabled = true;
  error.hidden = false;
} else renderExample();

function renderExample() {
  const renderer = new THREE.WebGLRenderer({canvas, antialias:true});
  renderer.setClearColor(0x080e17);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 300);
  const fold = createFold();
  scene.add(fold.mesh);

  let previous, dimensions;
  function draw() {
    const {clientWidth:w, clientHeight:h} = canvas;
    if (!w || !h) return;
    if (slider.value !== previous) {
      previous = slider.value;
      dimensions = fold.update(slider.valueAsNumber / 100);
    }
    const {radius, cut} = dimensions;
    document.querySelector('output').value = slider.value + '%';
    const scale = Math.min(devicePixelRatio, 2);
    if (canvas.width !== Math.floor(w * scale) || canvas.height !== Math.floor(h * scale)) {
      renderer.setPixelRatio(scale);
      renderer.setSize(w, h, false);
    }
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
}

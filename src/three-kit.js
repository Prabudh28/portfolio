// Shared helpers for both 3D scenes: renderer setup, orbit camera, HTML labels, textures.
import * as THREE from 'three';

import { reduceMotion, isSmall } from './env.js';
export { reduceMotion, isSmall };

export function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export const glowTexture = () => canvasTexture(128, 128, (x) => {
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
});
export const dotTexture = () => canvasTexture(64, 64, (x) => { x.fillStyle = '#fff'; x.beginPath(); x.arc(32, 32, 28, 0, 7); x.fill(); });

export function glowSprite(tex, color, scale) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  s.scale.set(scale, scale, 1); return s;
}

export function starField(n, rMin, rMax, tex) {
  const p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const r = rMin + Math.random() * (rMax - rMin), u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u);
    p.set([r * s * Math.cos(a), r * u, r * s * Math.sin(a)], i * 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ size: 1, map: tex, transparent: true, depthWrite: false, color: 0xcfd8ff, opacity: 0.8 }));
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/**
 * A scene bound to one canvas: renderer, camera, orbit-by-drag (never hijacks page scroll),
 * click picking, HTML labels, and rendering only while the canvas is on screen.
 */
export function createStage(canvas, labelsEl, opts) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, isSmall() ? 1.5 : 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(opts.fov || 50, 1, 0.1, 1000);
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), tmp = new THREE.Vector3();
  const orb = { theta: 0, phi: 1.2, r: 30, target: new THREE.Vector3(), minPhi: 0.2, maxPhi: 1.5, auto: 0, goal: null, ...opts.orbit };
  orb.target = new THREE.Vector3(...(opts.orbit.target || [0, 0, 0]));
  const stage = { THREE, renderer, scene, camera, orb, pickables: [], labels: [], onPick: null, onDrag: null, update: null, dragging: false, pointer: new THREE.Vector2() };

  stage.flyTo = (target, r, theta, phi) => { orb.goal = { t: target.clone(), r, theta, phi }; };

  function stepOrbit(dt) {
    const g = orb.goal;
    if (g) {
      const k = 1 - Math.pow(0.001, dt);
      orb.target.lerp(g.t, k); orb.r += (g.r - orb.r) * k;
      if (g.theta != null) { let d = g.theta - orb.theta; d = Math.atan2(Math.sin(d), Math.cos(d)); orb.theta += d * k; }
      if (g.phi != null) orb.phi += (g.phi - orb.phi) * k;
    } else if (!stage.dragging && !reduceMotion) orb.theta += orb.auto * dt;
    const s = Math.sin(orb.phi);
    camera.position.set(orb.target.x + orb.r * s * Math.sin(orb.theta), orb.target.y + orb.r * Math.cos(orb.phi), orb.target.z + orb.r * s * Math.cos(orb.theta));
    camera.lookAt(orb.target);
  }

  stage.addLabel = (obj, text, dy = 0, visibleTest) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'lbl'; b.textContent = text;
    b.addEventListener('click', () => stage.onPick && stage.onPick(obj));
    labelsEl.appendChild(b); stage.labels.push({ obj, el: b, dy, visibleTest });
  };
  function updateLabels(w, h) {
    for (const l of stage.labels) {
      l.obj.getWorldPosition(tmp); tmp.y += l.dy;
      const ok = !l.visibleTest || l.visibleTest(tmp.clone());
      tmp.project(camera);
      const vis = ok && tmp.z < 1 && Math.abs(tmp.x) < 1.05 && Math.abs(tmp.y) < 1.05;
      l.el.style.transform = `translate(${((tmp.x + 1) / 2) * w}px,${((1 - tmp.y) / 2) * h}px) translate(-50%,-120%)`;
      l.el.style.opacity = vis ? 1 : 0; l.el.style.pointerEvents = vis ? 'auto' : 'none'; l.el.tabIndex = vis ? 0 : -1;
    }
  }

  // Pointer: drag sideways to orbit; a short tap picks. Wheel is left to the page.
  let drag = null;
  canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, moved: 0, id: e.pointerId }; });
  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    stage.pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY;
    if (drag.moved > 6) { stage.dragging = true; if (!canvas.hasPointerCapture(drag.id)) canvas.setPointerCapture(drag.id); }
    if (!stage.dragging) return;
    if (stage.onDrag) { stage.onDrag(dx, dy); return; }
    orb.goal = null; orb.theta -= dx * 0.005; orb.phi = clamp(orb.phi - dy * 0.004, orb.minPhi, orb.maxPhi);
  });
  const end = (e) => {
    if (drag && !stage.dragging && stage.onPick && stage.pickables.length) {
      const r = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects(stage.pickables, false)[0];
      if (hit) stage.onPick(hit.object);
    }
    drag = null; stage.dragging = false;
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', () => { drag = null; stage.dragging = false; });
  canvas.addEventListener('pointerleave', () => { stage.pointer.set(0, 0); });

  let frameN = 0;
  function hover() {
    if (++frameN % 5 || stage.dragging || !stage.pickables.length) return;
    ray.setFromCamera(stage.pointer, camera);
    canvas.style.cursor = ray.intersectObjects(stage.pickables, false).length ? 'pointer' : 'grab';
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas); resize();

  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '100px' }).observe(canvas);

  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!visible || document.hidden) return;
    const t = clock.elapsedTime;
    stage.update && stage.update(t, reduceMotion ? dt * 0.25 : dt);
    stepOrbit(dt); updateLabels(canvas.clientWidth, canvas.clientHeight); hover();
    renderer.render(scene, camera);
  });
  return stage;
}

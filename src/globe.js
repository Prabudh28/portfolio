// The Journey Globe: pins for each place, gold arcs drawn as the story moves on.
import * as THREE from 'three';
import { createStage, dotTexture, starField, isSmall, reduceMotion } from './three-kit.js';
import { STOPS } from './data.js';

const D = Math.PI / 180;
function latLon(lat, lon, r) {
  const p = (90 - lat) * D, t = (lon + 180) * D;
  return new THREE.Vector3(-r * Math.sin(p) * Math.cos(t), r * Math.cos(p), r * Math.sin(p) * Math.sin(t));
}

export function createGlobe(canvas, labelsEl, onStop) {
  const small = isSmall();
  const stage = createStage(canvas, labelsEl, { fov: 40, orbit: { theta: 0, phi: Math.PI / 2, r: 36, target: [0, 0, 0] } });
  const { scene, camera } = stage;
  const R = 10, G = new THREE.Group(); scene.add(G);
  const dot = dotTexture();
  scene.add(starField(small ? 800 : 1600, 80, 200, dot));

  G.add(new THREE.Mesh(new THREE.SphereGeometry(R, 64, 64), new THREE.MeshPhongMaterial({ color: 0x0b1a26, emissive: 0x04090f, shininess: 12 })));
  const n = small ? 3000 : 6000, fp = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { // Fibonacci sphere of dots
    const y = 1 - (2 * (i + 0.5)) / n, rad = Math.sqrt(1 - y * y), th = i * 2.39996;
    fp.set([Math.cos(th) * rad * R * 1.004, y * R * 1.004, Math.sin(th) * rad * R * 1.004], i * 3);
  }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(fp, 3));
  G.add(new THREE.Points(fg, new THREE.PointsMaterial({ size: 0.08, color: 0x2bd4a4, transparent: true, opacity: 0.5 })));
  for (let la = -60; la <= 60; la += 30) {
    const pts = [...Array(97)].map((_, k) => latLon(la, k * 3.75, R * 1.006));
    G.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x1d3a48, transparent: true, opacity: 0.6 })));
  }
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(R * 1.12, 48, 48), new THREE.MeshBasicMaterial({ color: 0x2bd4a4, transparent: true, opacity: 0.07, side: THREE.BackSide, blending: THREE.AdditiveBlending })));
  scene.add(new THREE.AmbientLight(0x6688aa, 1.2));
  const light = new THREE.DirectionalLight(0xffffff, 1.4); light.position.set(-20, 10, 30); scene.add(light);

  const camDir = () => camera.position.clone().normalize();
  const pins = STOPS.map((s) => {
    const p = latLon(s.lat, s.lon, R * 1.01);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 16), new THREE.MeshBasicMaterial({ color: s.color }));
    pin.position.copy(p);
    const hit = new THREE.Mesh(new THREE.SphereGeometry(0.9, 8, 8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    pin.add(hit); hit.userData.pin = pin;
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.55, 32), new THREE.MeshBasicMaterial({ color: s.color, transparent: true, side: THREE.DoubleSide }));
    ring.position.copy(p); ring.lookAt(p.clone().multiplyScalar(2));
    G.add(pin, ring); pin.userData = { ring };
    stage.pickables.push(pin, hit);
    stage.addLabel(pin, s.name, 0.9, (v) => v.normalize().dot(camDir()) > 0.25);
    return pin;
  });

  const arcs = [];
  for (let i = 0; i < pins.length - 1; i++) {
    const a = pins[i].position, b = pins[i + 1].position;
    const mid = a.clone().add(b).multiplyScalar(0.5); mid.setLength(R * (1.2 + (a.distanceTo(b) / R) * 0.3));
    const pts = new THREE.QuadraticBezierCurve3(a, mid, b).getPoints(100);
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xf5b84b }));
    line.geometry.setDrawRange(0, 0); line.userData.n = 0; G.add(line); arcs.push(line);
  }

  let target = null, rx = 0.25, reached = -1;
  G.rotation.set(0.25, -1.6, 0);
  stage.onDrag = (dx, dy) => { target = null; G.rotation.y += dx * 0.006; rx = Math.max(-1, Math.min(1, G.rotation.x + dy * 0.004)); G.rotation.x = rx; };
  stage.onPick = (o) => { const pin = o.userData.pin || o; const i = pins.indexOf(pin); if (i >= 0) onStop(i); };

  stage.update = (t, dt) => {
    if (target) {
      let d = target.y - G.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d));
      G.rotation.y += d * Math.min(1, dt * 3); G.rotation.x += (target.x - G.rotation.x) * Math.min(1, dt * 3);
    } else if (!stage.dragging && !reduceMotion) G.rotation.y += 0.08 * dt;
    pins.forEach((p, i) => {
      const f = (t * 0.8 + i * 0.3) % 1, k = 1 + f * 1.2;
      p.userData.ring.scale.set(k, k, k); p.userData.ring.material.opacity = 1 - f;
    });
    arcs.forEach((l, i) => {
      const want = reached > i ? 101 : 0;
      l.userData.n += (want - l.userData.n) * Math.min(1, dt * 2);
      l.geometry.setDrawRange(0, Math.round(l.userData.n));
    });
  };

  return {
    // Turn the globe so the stop faces the camera, and draw the route up to it.
    showStop(i) {
      const s = STOPS[i], p = latLon(s.lat, s.lon, 1);
      target = { y: -Math.atan2(p.x, p.z), x: s.lat * D };
      reached = Math.max(reached, i);
    },
    resetRoute() { reached = -1; },
  };
}

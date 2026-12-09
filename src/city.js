// The Data City: each project is a lit tower, its height set by the size of the result.
import * as THREE from 'three';
import { createStage, canvasTexture, glowTexture, glowSprite, isSmall } from './three-kit.js';
import { PROJECTS } from './data.js';

export function createCity(canvas, labelsEl, onSelect) {
  const small = isSmall();
  const stage = createStage(canvas, labelsEl, {
    fov: 50,
    orbit: { theta: 0.8, phi: 1.02, r: small ? 84 : 56, target: [0, small ? 11 : 6, 0], minPhi: 0.35, maxPhi: 1.42, auto: 0.05 },
  });
  const { scene } = stage;
  scene.fog = new THREE.Fog(0x0a0f18, 50, 130);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), new THREE.MeshStandardMaterial({ color: 0x0c121b, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; scene.add(ground);
  const grid = new THREE.GridHelper(150, 75, 0x1f4b52, 0x14222e); grid.position.y = 0.01; scene.add(grid);
  scene.add(new THREE.HemisphereLight(0x9fc3ff, 0x0a0f18, 0.9));
  const sun = new THREE.DirectionalLight(0xffe0b0, 1.1); sun.position.set(30, 50, 20); scene.add(sun);

  // One window texture, cloned per tower so each can repeat to its own height.
  const windows = canvasTexture(64, 128, (x, w, h) => {
    x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
    for (let r = 0; r < 16; r++) for (let c = 0; c < 4; c++) {
      if (Math.random() < 0.55) { x.fillStyle = Math.random() < 0.7 ? '#ffd58a' : '#8ff0d6'; x.globalAlpha = 0.4 + Math.random() * 0.6; x.fillRect(c * 16 + 4, r * 8 + 2, 8, 4); }
    }
  });
  windows.wrapS = windows.wrapT = THREE.RepeatWrapping;
  const glow = glowTexture();

  function tower(x, z, w, h, base, intensity) {
    const t = windows.clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, Math.round(w / 3)), Math.max(1, Math.round(h / 5)));
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), new THREE.MeshStandardMaterial({ color: base, roughness: 0.8, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: intensity }));
    m.position.set(x, h / 2, z); scene.add(m); return m;
  }

  // Background skyline (not clickable), kept clear of the project blocks.
  for (let i = 0; i < (small ? 50 : 100); i++) {
    const a = Math.random() * Math.PI * 2, d = 24 + Math.random() * 46;
    tower(Math.cos(a) * d, Math.sin(a) * d, 2 + Math.random() * 3, 1.5 + Math.random() * 8, 0x141b26, 0.35);
  }

  const towers = PROJECTS.map((p, i) => {
    const col = i % 4, row = Math.floor(i / 4), h = 4 + p.impact * 16;
    const m = tower((col - 1.5) * 9, (row - 0.5) * 11, 3.4, h, 0x1a2433, 0.9);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.35, 3.6), new THREE.MeshBasicMaterial({ color: p.color }));
    roof.position.y = h / 2 + 0.18; m.add(roof);
    const g = glowSprite(glow, p.color, 5); g.position.y = h / 2 + 0.8; m.add(g);
    m.userData = { p, h, roof };
    stage.pickables.push(m, roof);
    stage.addLabel(roof, p.short, 1.6);
    return m;
  });

  // Data packets running along the streets.
  const packets = [];
  for (let i = 0; i < (small ? 24 : 48); i++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), new THREE.MeshBasicMaterial({ color: i % 2 ? 0x2bd4a4 : 0xf5b84b }));
    s.userData = { alongX: Math.random() < 0.5, lane: (Math.floor(Math.random() * 9) - 4) * 4.5, offset: Math.random() * 90, speed: 4 + Math.random() * 6 };
    scene.add(s); packets.push(s);
  }
  stage.update = (t) => {
    for (const s of packets) {
      const u = s.userData, d = ((u.offset + t * u.speed) % 90) - 45;
      s.position.set(u.alongX ? d : u.lane, 0.3, u.alongX ? u.lane : d);
    }
  };

  const home = { t: new THREE.Vector3(0, small ? 11 : 6, 0), r: small ? 84 : 56 };
  function focus(i) {
    const m = towers[i];
    const tgt = new THREE.Vector3(m.position.x, m.userData.h * 0.65, m.position.z);
    stage.flyTo(tgt, small ? 38 : 22, null, 1.12);
    onSelect(m.userData.p);
  }
  stage.onPick = (o) => { const m = towers.includes(o) ? o : o.parent; const i = towers.indexOf(m); if (i >= 0) focus(i); };

  let tourTimer = null, idx = -1;
  return {
    focusById(id) { const i = PROJECTS.findIndex((p) => p.id === id); if (i >= 0) { idx = i; focus(i); } },
    overview() { stage.flyTo(home.t, home.r, null, 1.02); },
    toggleTour() {
      if (tourTimer) { clearInterval(tourTimer); tourTimer = null; return false; }
      const next = () => { idx = (idx + 1) % towers.length; focus(idx); };
      next(); tourTimer = setInterval(next, 4000); return true;
    },
    stopTour() { if (tourTimer) { clearInterval(tourTimer); tourTimer = null; } },
  };
}

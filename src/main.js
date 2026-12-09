import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/space-grotesk/500.css';
import '@fontsource/space-grotesk/700.css';
import './style.css';
import { PROFILE, PROJECTS, CHAPTERS, SKILLS, CERTS } from './data.js';
import { webglOK, reduceMotion } from './env.js';
import { initChat } from './chat.js';

const $ = (id) => document.getElementById(id);
const hex = (n) => '#' + n.toString(16).padStart(6, '0');
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

/* ---------- project detail panel (hero) ---------- */
function showDetail(p) {
  $('d-kicker').textContent = p.kicker; $('d-title').textContent = p.name; $('d-metric').textContent = p.metric; $('d-body').textContent = p.body;
  const tags = $('d-tags'); tags.textContent = ''; p.tags.forEach((t) => tags.appendChild(el('span', null, t)));
  const link = $('d-link'); link.hidden = !p.link; if (p.link) link.href = p.link;
  $('detail').hidden = false;
}
$('detail-close').addEventListener('click', () => { $('detail').hidden = true; city && city.overview(); });

/* ---------- project list ---------- */
let city = null;
const list = $('project-list');
PROJECTS.forEach((p) => {
  const c = el('article', 'card');
  const k = el('p', 'kicker'); const sw = el('span', 'swatch'); sw.style.background = hex(p.color); k.append(sw, p.kicker);
  c.append(k, el('h3', null, p.name), el('p', 'metric', p.metric), el('p', null, p.body));
  const row = el('div', 'row');
  if (p.link) { const a = el('a', 'link', 'Repository →'); a.href = p.link; a.rel = 'noopener'; row.appendChild(a); }
  const b = el('button', 'textbtn', 'Show in city'); b.type = 'button'; b.dataset.city = p.id;
  b.addEventListener('click', () => { $('top').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }); city && city.focusById(p.id); if (!city) showDetail(p); });
  row.appendChild(b); c.appendChild(row); list.appendChild(c);
});

/* ---------- journey chapters ---------- */
let globe = null;
const chapterButtons = CHAPTERS.map((ch, i) => {
  const li = el('li'); const b = el('button'); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
  b.append(el('span', 'when', ch.when), el('span', 't', ch.title), el('span', 'b', ch.body));
  b.addEventListener('click', () => { stopPlay(); selectChapter(i); });
  li.appendChild(b); $('chapters').appendChild(li); return b;
});
function selectChapter(i) {
  chapterButtons.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
  globe && globe.showStop(CHAPTERS[i].stop);
}
let playTimer = null;
function stopPlay() { if (playTimer) { clearInterval(playTimer); playTimer = null; $('play').textContent = 'Play the journey'; } }
$('play').addEventListener('click', () => {
  if (playTimer) { stopPlay(); return; }
  globe && globe.resetRoute();
  let i = 0; selectChapter(0); $('play').textContent = 'Stop';
  playTimer = setInterval(() => { i++; if (i >= CHAPTERS.length) { stopPlay(); return; } selectChapter(i); }, 3500);
});
selectChapter(0);

/* ---------- skills, contact, footer ---------- */
Object.entries(SKILLS).forEach(([group, items]) => {
  const d = el('div'); d.appendChild(el('h3', null, group)); const chips = el('div', 'chips');
  items.forEach((s) => chips.appendChild(el('span', null, s))); d.appendChild(chips); $('skill-list').appendChild(d);
});
CERTS.forEach((c) => $('cert-list').appendChild(el('li', null, c)));
// The address is assembled in the browser so simple scrapers reading the HTML do not see it.
const mail = $('mail');
mail.href = 'mailto:' + PROFILE.email;
mail.addEventListener('click', () => { $('mail-text').textContent = PROFILE.email; });
$('year').textContent = new Date().getFullYear();

initChat();

/* ---------- 3D scenes, loaded only when WebGL works ---------- */
if (!webglOK()) {
  document.documentElement.classList.add('no3d');
} else {
  Promise.all([import('./city.js'), import('./globe.js')]).then(([c, g]) => {
    city = c.createCity($('city'), $('city-labels'), showDetail);
    globe = g.createGlobe($('globe'), $('globe-labels'), (stopIndex) => {
      stopPlay(); const i = CHAPTERS.findIndex((ch) => ch.stop === stopIndex); selectChapter(i < 0 ? 0 : i);
    });
    selectChapter(0);
    const tour = $('tour');
    tour.addEventListener('click', () => { const on = city.toggleTour(); tour.classList.toggle('on', on); tour.textContent = on ? 'Stop the tour' : 'Take the city tour'; });
  }).catch(() => document.documentElement.classList.add('no3d'));
}

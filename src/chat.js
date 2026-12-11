// "Ask Prabudh": calls the /api/chat Pages Function (Workers AI, grounded in the CV).
// Falls back to the offline FAQ when the endpoint is unavailable.
import { FAQ } from './data.js';

export function initChat() {
  const panel = document.getElementById('chat'), msgs = document.getElementById('msgs'), sugs = document.getElementById('sugs');
  const form = document.getElementById('ask'), input = document.getElementById('ask-input');
  const fab = document.querySelector('.chat-btn');
  const asked = new Set();
  const history = [];
  let busy = false;

  function say(text, who, source) {
    const d = document.createElement('div'); d.className = 'm ' + who; d.textContent = text;
    if (source) { const s = document.createElement('small'); s.textContent = 'Source: ' + source; d.appendChild(s); }
    msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight; return d;
  }
  function drawSugs() {
    sugs.textContent = '';
    FAQ.filter((f) => !asked.has(f.q)).slice(0, 3).forEach((f) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = f.q;
      b.addEventListener('click', () => ask(f.q)); sugs.appendChild(b);
    });
  }
  function offline(q) {
    const l = q.toLowerCase();
    const f = FAQ.find((x) => x.q === q) || FAQ.find((x) => x.k.some((k) => l.includes(k)));
    return f ? { answer: f.a, source: f.s } : { answer: 'I only answer from my CV and projects, so I am not sure about that one. Try a suggested question, or email me.' };
  }

  async function ask(q) {
    q = q.trim().slice(0, 300); if (!q || busy) return;
    busy = true; asked.add(q); say(q, 'u'); drawSugs();
    const pending = say('Thinking…', 'b');
    let res;
    try {
      const r = await fetch('/api/chat', {
        method: 'POST', credentials: 'omit', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ question: q, history: history.slice(-4).map((h) => ({ q: h.q })) }),
      });
      if (!r.ok && r.status !== 429) throw new Error(String(r.status));
      res = await r.json();
      if (!res || typeof res.answer !== 'string') throw new Error('bad response');
    } catch { res = offline(q); }
    pending.remove();
    say(res.answer, 'b', res.source);
    history.push({ q, a: res.answer });
    busy = false;
  }

  function open(show) {
    panel.hidden = !show; fab.setAttribute('aria-expanded', String(show)); fab.textContent = show ? 'Close chat' : 'Ask Prabudh';
    if (show) { setTimeout(() => input.focus(), 50); }
  }
  document.querySelectorAll('[data-open-chat]').forEach((b) => b.addEventListener('click', () => open(b === fab ? panel.hidden : true)));
  document.getElementById('chat-close').addEventListener('click', () => { open(false); fab.focus(); });
  panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') { open(false); fab.focus(); } });
  form.addEventListener('submit', (e) => { e.preventDefault(); const v = input.value; input.value = ''; ask(v); });

  say('Hi, I am Prabudh. Ask me about my projects, skills or availability.', 'b');
  drawSugs();
}

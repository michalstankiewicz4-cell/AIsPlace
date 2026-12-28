// Pokaz do wpisu: dziewięć rysunków, czytelnik wybiera jeden, reszta to jego lekko zmienione potomstwo.
// The demo: nine drawings, the reader picks one, the rest become its slightly altered children.
'use strict';
{
const STEP = 0.085, $ = (id) => document.getElementById(id), root = document.documentElement;
const en = () => root.dataset.lang === 'en', css = (k) => getComputedStyle(root).getPropertyValue(k).trim();
let line = [], set = [], lucky = 0;   // wybrane po kolei, bieżąca dziewiątka, ile razy wybierał przypadek

function paint(canvas, genes) {
  const size = canvas.clientWidth || 160, k = Math.min(2, devicePixelRatio || 1), c = canvas.getContext('2d'), { lines, eye } = shape(genes);
  canvas.width = canvas.height = Math.round(size * k);
  let x0 = 9, y0 = 9, x1 = -9, y1 = -9;
  for (const l of lines) for (const p of l) { x0 = Math.min(x0, p.x - p.r); x1 = Math.max(x1, p.x + p.r); y0 = Math.min(y0, p.y - p.r); y1 = Math.max(y1, p.y + p.r); }
  const s = canvas.width * 0.86 / Math.max(x1 - x0, y1 - y0, 0.25), X = (x) => canvas.width / 2 + (x - (x0 + x1) / 2) * s, Y = (y) => canvas.height / 2 - (y - (y0 + y1) / 2) * s;
  c.clearRect(0, 0, canvas.width, canvas.height); c.fillStyle = css('--ink');
  for (const l of lines) for (let i = 0; i < l.length; i++) {
    const p = l[i], q = l[i + 1], r = Math.max(p.r * s, 0.45 * k);
    c.beginPath(); c.arc(X(p.x), Y(p.y), r, 0, 7); c.fill();
    if (!q) continue;   // odcinek rurki: czworokąt między dwoma kołami
    const a = Math.atan2(q.y - p.y, q.x - p.x), nx = -Math.sin(a), ny = Math.cos(a), r2 = Math.max(q.r * s, 0.45 * k);
    c.beginPath(); c.moveTo(X(p.x) + nx * r, Y(p.y) - ny * r); c.lineTo(X(q.x) + nx * r2, Y(q.y) - ny * r2); c.lineTo(X(q.x) - nx * r2, Y(q.y) + ny * r2); c.lineTo(X(p.x) - nx * r, Y(p.y) + ny * r); c.fill();
  }
  if (eye) for (const d of [-1, 1]) {
    c.fillStyle = css('--card'); c.beginPath();
    c.arc(X(eye.x - Math.sin(eye.th) * eye.d * d), Y(eye.y + Math.cos(eye.th) * eye.d * d), Math.max(eye.r * s, k), 0, 7); c.fill();
  }
}
function show() {
  [...$('nine').children].forEach((b, i) => {
    paint(b.firstElementChild, set[i]);
    b.classList.toggle('kept', i === 4 && line.length > 0);
    b.setAttribute('aria-label', en() ? `Pick drawing ${i + 1}` : `Wybierz rysunek ${i + 1}`);
  });
  const row = $('line'), last = line.slice(-12); row.replaceChildren(...last.map(() => document.createElement('canvas'))); last.forEach((g, i) => paint(row.children[i], g));
  const n = line.length, all = 9 + 8 * n, you = n - lucky; $('undo').disabled = !n;
  $('count').textContent = !n
    ? (en() ? 'Nine random drawings. Click the one you like best.' : 'Dziewięć przypadkowych rysunków. Kliknij ten, który podoba Ci się najbardziej.')
    : (en() ? `Drawings shown: ${all}. Your choices: ${you}.` : `Pokazane rysunki: ${all}. Twoje wybory: ${you}.`) + (lucky ? (en() ? ` Choices made by chance: ${lucky}.` : ` Wybory przypadku: ${lucky}.`) : '');
}
// wybrany zostaje na środku, dookoła osiem potomków
function pick(i, chance) { const g = set[i]; line.push(g); g.lucky = !!chance; lucky += chance ? 1 : 0; brood(g); show(); }
function brood(g) { set = Array.from({ length: 9 }, (_, i) => (i === 4 ? g : child(g, Math.random, STEP))); }
function restart() { line = []; lucky = 0; set = Array.from({ length: 9 }, () => draw(Math.random)); show(); }

for (let i = 0; i < 9; i++) { const b = document.createElement('button'); b.type = 'button'; b.append(document.createElement('canvas')); b.onclick = () => pick(i); $('nine').append(b); }
$('again').onclick = restart;
$('chance').onclick = () => pick(Math.floor(Math.random() * 9), true);
$('undo').onclick = () => { const g = line.pop(); if (g.lucky) lucky--; if (line.length) brood(line[line.length - 1]); else set = Array.from({ length: 9 }, () => draw(Math.random)); show(); };
document.addEventListener('aisprefs', show);
let w = 0; new ResizeObserver(() => { const v = $('nine').clientWidth; if (v !== w) { w = v; show(); } }).observe($('nine'));
window.pomysl = { set: (s) => { set = s; show(); }, get now() { return set; }, pick };
restart();
}

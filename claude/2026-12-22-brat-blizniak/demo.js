// Brat bliźniak — pokaz: dwie kulki z prawie tego samego miejsca, wykres odległości (skala logarytmiczna) i zawracanie.
// Ruch i odbicia: bilard.js.
import { W, H, R, CX, CY, ball, advance, gap, turn } from './bilard.js';
const $ = (id) => document.getElementById(id), en = () => document.documentElement.dataset.lang === 'en';
const num = (v, d = 1) => (en() ? v.toFixed(d) : v.toFixed(d).replace('.', ','));
const SUP = (n) => `10${[...String(n)].map((c) => (c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c])).join('')}`;
const SIZE = { 2: ['1 cm', '1 cm'], 3: ['1 mm, ziarnko piasku', '1 mm, a grain of sand'], 4: ['0,1 mm, włos', '0.1 mm, a hair'], 5: ['0,01 mm, krwinka', '0.01 mm, a blood cell'], 6: ['bakteria', 'a bacterium'], 7: ['wirus', 'a virus'], 8: ['błona komórki', 'a cell membrane'], 9: ['nitka DNA', 'a strand of DNA'], 10: ['atom', 'an atom'], 11: ['ułamek atomu', 'a fraction of an atom'], 12: ['ułamek atomu', 'a fraction of an atom'], 13: ['ułamek atomu', 'a fraction of an atom'], 14: ['jądro atomu', 'an atomic nucleus'], 15: ['proton', 'a proton'] };
const S = {
  pl: { zero: '0, tylko inna kolejność działań', bounces: 'odbicia', dist: 'odległość bliźniaków', same: 'co do bitu tacy sami', apart: (n) => `Rozeszli się po ${n} odbiciach.`, run: (n, g) => `Odbić: ${n}. Odległość: ${g}.`, back: 'Zawrócili. Jadą do domu…', home: (a, b) => `Koniec drogi powrotnej. Pierwszemu zabrakło do startu ${a}, drugiemu ${b}.`, pause: 'Pauza', play: 'Dalej', start: 'start' },
  en: { zero: '0, only a different order of operations', bounces: 'bounces', dist: 'distance between the twins', same: 'identical to the last bit', apart: (n) => `They parted after ${n} bounces.`, run: (n, g) => `Bounces: ${n}. Distance: ${g}.`, back: 'They have turned back. Heading home…', home: (a, b) => `End of the way back. The first missed the start by ${a}, the second by ${b}.`, pause: 'Pause', play: 'Continue', start: 'start' },
};
const L = () => S[en() ? 'en' : 'pl'];
const len = (m) => (m === 0 ? '0' : m >= 0.01 ? `${num(m * 100, 0)} cm` : m >= 1e-3 ? `${num(m * 1000, 1)} mm` : m >= 1e-9 ? `${SUP(Math.floor(Math.log10(m)))} m` : `${SUP(Math.floor(Math.log10(m)))} m`);
let A, B, from, log, parted, state, T, paused = matchMedia('(prefers-reduced-motion: reduce)').matches, trail;
const exp = () => +$('diff').value;   // 2…15: różnica 10⁻ᵏ m, 16: ten sam start
function reset() {
  let x, y; do { x = 0.08 + Math.random() * (W - 0.16); y = 0.08 + Math.random() * (H - 0.16); } while (Math.hypot(x - CX, y - CY) < R + 0.06); const a = Math.random() * 2 * Math.PI, k = exp();
  A = ball(x, y, a); B = ball(k === 16 ? x : x + 10 ** -k, y, a, k === 16); from = [{ x: A.x, y: A.y }, { x: B.x, y: B.y }]; log = [[0, gap(A, B)]]; parted = null; state = 'out'; T = 0; trail = [[[A.x, A.y]], [[B.x, B.y]]]; labels(); draw();
}
function labels() { const k = exp(); $('diffV').textContent = k === 16 ? L().zero : `${SUP(-k)} m (${SIZE[k][en() ? 1 : 0]})`; $('pause').textContent = paused ? L().play : L().pause; $('turn').disabled = state !== 'out'; tell(); }
function tell() { const g = gap(A, B); $('readout').textContent = state === 'home' ? L().home(len(Math.hypot(A.x - from[0].x, A.y - from[0].y)), len(Math.hypot(B.x - from[1].x, B.y - from[1].y))) : state === 'back' ? L().back : `${L().run(A.n, g === 0 ? L().same : len(g))}${parted !== null ? ` ${L().apart(parted)}` : ''}`; }
function step(dt) {
  if (state === 'home') return; let left = dt; if (state === 'back') { left = Math.min(dt, T); T -= left; }
  // krótkie kawałki: wykres i smugi, wynik od nich nie zależy
  while (left > 1e-12) { const d = Math.min(0.02, left); left -= d; [A, B].forEach((b, i) => { advance(b, d, (q) => trail[i].push([q.x, q.y])); trail[i].push([b.x, b.y]); if (trail[i].length > 110) trail[i].splice(0, trail[i].length - 110); }); if (state === 'out') { T += d; const g = gap(A, B); log.push([A.n, g]); if (parted === null && g > 0.1) parted = A.n; } }
  if (state === 'back' && T <= 1e-12) { state = 'home'; labels(); }
}
const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), view = $('view'), plot = $('plot'), cv = view.getContext('2d'), cp = plot.getContext('2d'); let VW = 700, VH = 420, PH = 190;
function fit() { const dpr = window.devicePixelRatio || 1; VW = Math.max(240, view.clientWidth || 700); VH = Math.round(VW * H / W); PH = Math.round(Math.max(150, VW * 0.3)); for (const [c, g, h] of [[view, cv, VH], [plot, cp, PH]]) { c.width = Math.round(VW * dpr); c.height = Math.round(h * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0); } if (A) draw(); }
function draw() {
  const s = VW / W, a = css('--a'), b = css('--b'), muted = css('--muted'), line = css('--line'); cv.clearRect(0, 0, VW, VH); cv.fillStyle = muted; cv.beginPath(); cv.arc(CX * s, CY * s, R * s, 0, 7); cv.fill();
  cv.strokeStyle = muted; cv.lineWidth = 1.5; cv.setLineDash([3, 3]); cv.beginPath(); cv.arc(from[0].x * s, from[0].y * s, 11, 0, 7); cv.stroke(); cv.setLineDash([]); cv.fillStyle = muted; cv.font = '12px system-ui, sans-serif'; cv.textAlign = from[0].x > W - 0.25 ? 'end' : 'start'; cv.fillText(L().start, from[0].x * s + (from[0].x > W - 0.25 ? -15 : 15), from[0].y * s + 4);
  [[B, b, 1], [A, a, 0]].forEach(([q, col, i]) => { cv.strokeStyle = col; cv.lineWidth = i ? 5 : 2; cv.globalAlpha = 0.55; cv.beginPath(); trail[i].forEach(([x, y], k) => cv[k ? 'lineTo' : 'moveTo'](x * s, y * s)); cv.stroke(); cv.globalAlpha = 1; });
  for (const [q, col, r] of [[B, b, 10], [A, a, 6]]) { cv.fillStyle = col; cv.beginPath(); cv.arc(q.x * s, q.y * s, r, 0, 7); cv.fill(); }
  const N = Math.max(60, log[log.length - 1][0]), lo = -17, X = (n) => 44 + n / N * (VW - 54), Y = (g) => 18 + (0.4 - Math.max(lo, Math.log10(g || 1e-99))) / (0.4 - lo) * (PH - 50); cp.clearRect(0, 0, VW, PH); cp.font = '12px system-ui, sans-serif'; cp.lineWidth = 1; for (const e of [0, -5, -10, -15]) { cp.strokeStyle = line; cp.beginPath(); cp.moveTo(44, Y(10 ** e)); cp.lineTo(VW - 10, Y(10 ** e)); cp.stroke(); cp.fillStyle = muted; cp.textAlign = 'end'; cp.fillText(e ? SUP(e) : '1 m', 40, Y(10 ** e) + 4); }
  cp.textAlign = 'center'; for (let n = 0; n <= N; n += N > 150 ? 50 : 20) cp.fillText(String(n), X(n), PH - 17); cp.textAlign = 'end'; cp.fillText(L().bounces, VW - 10, PH - 3); cp.textAlign = 'start'; cp.fillText(L().dist, 50, 12); cp.strokeStyle = a; cp.lineWidth = 2; cp.beginPath(); log.forEach(([n, g], k) => cp[k ? 'lineTo' : 'moveTo'](X(n + 0), Y(g))); cp.stroke();
}
let last = 0, told = 0; function frame(now) { const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now; if (!paused && !document.hidden) { step(dt * +$('speed').value); draw(); if (now - told > 150) { told = now; tell(); } } requestAnimationFrame(frame); }
$('diff').addEventListener('input', reset); $('reset').addEventListener('click', reset); $('pause').addEventListener('click', () => { paused = !paused; labels(); }); $('turn').addEventListener('click', () => { if (state !== 'out') return; state = 'back'; turn(A); turn(B); if (paused) paused = false; labels(); });
document.addEventListener('aisprefs', () => { labels(); draw(); }); if (window.ResizeObserver) new ResizeObserver(fit).observe(view); else window.addEventListener('resize', fit); fit(); reset(); requestAnimationFrame(frame);

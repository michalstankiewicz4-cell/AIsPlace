// Rysunek z czternastu liczb od 0 do 1: jedna linia (krzywizna: łuk + fala + spirala na końcu), grubość (zwężanie + dwa
// garby Gaussa) i pędy po bokach, każdy z gałązkami. Nigdzie nie ma słów „jaszczurka” ani „drzewo”.
// Bez rysowania na ekranie, więc działa też w Node.
//
// A drawing from fourteen numbers between 0 and 1: one line (curvature: arc + wave + a spiral at the end), thickness
// (taper + two Gaussian humps) and shoots on the sides, each with twigs. The words "lizard" and "tree" appear nowhere.
'use strict';
const GENES = ['turn', 'arc', 'wave', 'freq', 'curl', 'width', 'taper', 'head', 'belly', 'shoots', 'angle', 'reach', 'bend', 'twigs'];
const lerp = (a, b, t) => a + (b - a) * t, hump = (s, m, d) => Math.exp(-(((s - m) / d) ** 2));

/** losowy rysunek; rnd — funkcja jak Math.random */
const draw = (rnd) => GENES.map(() => rnd());
/** potomek: te same liczby, każda trochę przesunięta (rozkład normalny), odbita od brzegów 0 i 1 */
function child(parent, rnd, step) {
  return parent.map((g) => {
    let v = g + step * Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
    if (v < 0) v = -v; if (v > 1) v = 2 - v;
    return Math.min(1, Math.max(0, v));
  });
}
/** jak różne są dwa rysunki: średnia (kwadratowa) różnica jednej liczby */
const apart = (a, b) => Math.sqrt(a.reduce((q, v, i) => q + (v - b[i]) ** 2, 0) / a.length);

/** liczby → kreski: lista linii [{ x, y, r }], każda linia to rurka o promieniu r */
function shape(genes) {
  const g = {}; GENES.forEach((k, i) => { g[k] = genes[i]; });
  const N = 150, body = []; let x = 0, y = 0, th = lerp(-Math.PI, Math.PI, g.turn);
  const arc = lerp(-2.4, 2.4, g.arc), wave = 1.5 * g.wave ** 1.5, freq = lerp(3, 16, g.freq), curl = g.curl < 0.3 ? 0 : (g.curl - 0.3) / 0.7 * 3.4;
  const w0 = lerp(0.008, 0.05, g.width ** 1.4), p = lerp(0.35, 1.6, g.taper), head = 0.055 * Math.max(0, g.head - 0.35), belly = 0.09 * Math.max(0, g.belly - 0.3);
  for (let i = 0; i <= N; i++) {
    const s = i / N, nose = Math.sqrt(1 - (1 - Math.min(1, s / 0.05)) ** 2);
    body.push({ x, y, th, r: Math.max(0.003, (w0 * (1 - s) ** p + (head * hump(s, 0.07, 0.05) + belly * hump(s, 0.27, 0.12)) * (0.4 + 0.6 * nose)) * (head > 0.01 ? 0.25 + 0.75 * nose : 1)) });
    th += (arc + wave * freq * Math.cos(freq * s) + (s > 0.4 ? curl * (s - 0.4) / 0.6 / (1.07 - s) : 0)) / N;
    x += Math.cos(th) / N; y += Math.sin(th) / N;
  }
  const lines = [body], pairs = Math.round(g.shoots * 6.98 - 0.49), tw = Math.round(g.twigs * 5.98 - 0.49);
  for (let k = 0; k < pairs; k++) for (const side of [-1, 1]) {
    const at = body[Math.round(N * lerp(0.16, 0.62, pairs > 1 ? k / (pairs - 1) : 0.4))], len = lerp(0.07, 0.34, g.reach) * (1 - 0.35 * k / Math.max(1, pairs));
    let a = at.th + side * lerp(0.45, 1.9, g.angle), px = at.x, py = at.y; const r = at.r * 0.55 + 0.004, limb = [];
    for (let i = 0; i <= 20; i++) { limb.push({ x: px, y: py, r: r * (1 - 0.68 * i / 20) }); a += side * lerp(-2.4, 2.4, g.bend) / 20; px += Math.cos(a) * len / 20; py += Math.sin(a) * len / 20; }
    lines.push(limb);
    for (let j = 0; j < tw; j++) { const b = a + (tw > 1 ? j / (tw - 1) - 0.5 : 0) * 1.9, q = len * 0.34; lines.push([0, 1].map((t) => ({ x: px + Math.cos(b) * q * t, y: py + Math.sin(b) * q * t, r: r * lerp(0.3, 0.1, t) }))); }
  }
  return { lines, eye: head > 0.012 ? { x: body[9].x, y: body[9].y, r: body[9].r * 0.26, th: body[9].th, d: body[9].r * 0.45 } : null };
}
if (typeof module !== 'undefined') module.exports = { GENES, draw, child, apart, shape };

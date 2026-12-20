// Energia z niczego — dwie skrzynki w jednym wymiarze: ciężka na ziemi, lekka wsunięta w nią na starcie.
// Impulsy sekwencyjne (8 przejść), krok 1/240 s, bez odbicia i tarcia. Dwa sposoby rozsuwania brył:
//   'baumgarte' — prędkość docelowa w styku β/h·(głębokość − luz): rozsuwanie zostaje w prędkości brył,
//   'split'     — styk tylko zatrzymuje zbliżanie, rozsuwa osobna prędkość pozorna (znika po kroku).
// Energia układu = ruch + położenie (środki skrzynek), liczona względem spoczynku (skrzynki jedna na drugiej): uczciwe
// rozsunięcie kończy na zerze, wszystko ponad zerem symulacja wymyśliła.
'use strict';
(() => {
  const G = 9.81, H = 1 / 240, ITER = 8, SLOP = 0.002, T_END = 6;
  const MASSES = [0.0135, 0.1, 0.5, 2, 10];
  // teksty w języku strony (../../prefs.js — html[data-lang]); liczby z przecinkiem po polsku, z kropką po angielsku
  const T = {
    pl: { mass: ['13,5 g (puszka)', '0,1 kg', '0,5 kg', '2 kg', '10 kg'], left: 'przez prędkość', right: 'osobno',
      peak: (cm) => `najwyżej ${cm} cm nad spoczynkiem`, scale: (m) => `skala: ${m} m wysokości`, energy: 'energia ponad spoczynek',
      read: (a, b, pa, pb) => `Najwięcej energii ponad spoczynek: przez prędkość ${a}, osobno ${b}. Górna skrzynka podskoczyła o ${pa} cm i ${pb} cm.` },
    en: { mass: ['13.5 g (a can)', '0.1 kg', '0.5 kg', '2 kg', '10 kg'], left: 'through the velocity', right: 'separately',
      peak: (cm) => `at most ${cm} cm above rest`, scale: (m) => `scale: ${m} m high`, energy: 'energy above rest',
      read: (a, b, pa, pb) => `Most energy above rest: through the velocity ${a}, separately ${b}. The top box jumped ${pa} cm and ${pb} cm.` },
  };
  const en = () => document.documentElement.dataset.lang === 'en';
  const S = () => T[en() ? 'en' : 'pl'];
  const BOTTOM = { m: 18, h: 0.6 }, TOP_H = 0.2;
  const $ = (id) => document.getElementById(id);
  const num = (x, d = 1) => (en() ? x.toFixed(d) : x.toFixed(d).replace('.', ','));

  function makeWorld(mode, depth, mTop, beta) {
    return { mode, beta, t: 0, b: [{ m: BOTTOM.m, h: BOTTOM.h, y: 0, v: 0, vp: 0 }, { m: mTop, h: TOP_H, y: BOTTOM.h - depth, v: 0, vp: 0 }], E: [], peak: 0, rest: BOTTOM.h };
  }
  const energy = (w) => w.b.reduce((s, b) => s + 0.5 * b.m * b.v * b.v + b.m * G * (b.y + b.h / 2), 0);

  // styk: dolna bryła (albo ziemia — null) i górna; zwraca głębokość wnikania
  function contacts(w) {
    const [a, b] = w.b;
    return [{ lo: null, up: a, d: -a.y }, { lo: a, up: b, d: a.y + a.h - b.y }];
  }
  function solve(cs, key, target) {
    for (const c of cs) c.j = 0;
    for (let k = 0; k < ITER; k++) for (const c of cs) {
      if (c.d <= 0 && target(c) <= 0) continue;
      const vr = c.up[key] - (c.lo ? c.lo[key] : 0);
      const kInv = 1 / c.up.m + (c.lo ? 1 / c.lo.m : 0);
      let dj = (target(c) - vr) / kInv;
      const j0 = c.j; c.j = Math.max(0, j0 + dj); dj = c.j - j0;
      c.up[key] += dj / c.up.m; if (c.lo) c.lo[key] -= dj / c.lo.m;
    }
  }
  function step(w) {
    for (const b of w.b) { b.v -= G * H; b.vp = 0; }
    const cs = contacts(w).filter((c) => c.d > -0.01);   // styki blisko — jak w silniku: tylko nachodzące
    const push = (c) => w.beta / H * Math.max(0, c.d - SLOP);
    if (w.mode === 'baumgarte') solve(cs.filter((c) => c.d > 0), 'v', push);
    else { solve(cs.filter((c) => c.d > 0), 'v', () => 0); solve(cs.filter((c) => c.d > 0), 'vp', push); }
    for (const b of w.b) b.y += (b.v + b.vp) * H;
    w.t += H;
    const top = w.b[1];
    w.peak = Math.max(w.peak, top.y - w.rest);
  }

  let worlds = [], E0 = 0, last = 0, acc = 0;
  function reset() {
    const depth = +$('depth').value / 100, mi = +$('mass').value, beta = +$('beta').value;
    labels();
    worlds = ['baumgarte', 'split'].map((m) => makeWorld(m, depth, MASSES[mi], beta));
    E0 = BOTTOM.m * G * BOTTOM.h / 2 + MASSES[mi] * G * (BOTTOM.h + TOP_H / 2);   // spoczynek: jedna na drugiej
    acc = 0; last = 0;
    for (const w of worlds) w.E.push([0, energy(w) - E0]);
  }
  function labels() { $('depthV').textContent = `${num(+$('depth').value, 1)} cm`; $('massV').textContent = S().mass[+$('mass').value]; $('betaV').textContent = num(+$('beta').value, 2); }
  document.addEventListener('aisprefs', labels);   // język zmieniony — podpisy suwaków (płótna rysują się co klatkę)
  for (const id of ['depth', 'mass', 'beta']) $(id).addEventListener('input', reset);
  $('reset').addEventListener('click', reset);

  const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const view = $('view'), plot = $('plot'), cv = view.getContext('2d'), cp = plot.getContext('2d');
  // płótna w pikselach ekranu: szerokość z układu strony, wysokość z proporcji (na telefonie wyższe), rysowanie
  // w pikselach CSS — napisy mają tę samą wielkość na każdym ekranie
  let VW = 900, VH = 360, PW = 900, PH = 200, narrow = false;
  function fit() {
    const dpr = window.devicePixelRatio || 1, w = Math.max(240, view.clientWidth || 900);
    narrow = w < 560;
    VW = PW = w; VH = Math.round(w * (narrow ? 0.8 : 0.4)); PH = Math.round(w * (narrow ? 0.5 : 0.22));
    for (const [c, ctx, h] of [[view, cv, VH], [plot, cp, PH]]) {
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }
  if (window.ResizeObserver) new ResizeObserver(fit).observe(view); else window.addEventListener('resize', fit);
  fit();
  const font = (px) => `${narrow ? Math.round(px * 0.8) : px}px system-ui, sans-serif`;

  function drawView() {
    const W = VW, Hh = VH, half = W / 2, fg = css('--fg'), muted = css('--muted'), cols = [css('--a'), css('--b')];
    cv.clearRect(0, 0, W, Hh);
    const top = Math.max(1.6, ...worlds.map((w) => w.b[1].y + TOP_H + 0.2));
    const s = (Hh - 60) / top, gy = Hh - 20, wa = half * 0.32, wb = half * 0.16;
    worlds.forEach((w, i) => {
      const x0 = i * half, cx = x0 + half / 2;
      cv.strokeStyle = muted; cv.lineWidth = 2; cv.beginPath(); cv.moveTo(x0 + 10, gy); cv.lineTo(x0 + half - 10, gy); cv.stroke();
      const [a, b] = w.b;
      cv.fillStyle = muted; cv.fillRect(cx - wa, gy - (a.y + a.h) * s, 2 * wa, a.h * s);
      cv.fillStyle = cols[i]; cv.fillRect(cx - wb, gy - (b.y + b.h) * s, 2 * wb, b.h * s);
      cv.fillStyle = fg; cv.font = font(15); cv.textAlign = 'center';
      cv.fillText(i ? S().right : S().left, cx, 20, half - 8);
      cv.fillStyle = muted; cv.font = font(13);
      cv.fillText(S().peak(num(w.peak * 100, 1)), cx, 38, half - 8);
    });
    cv.fillStyle = muted; cv.textAlign = 'start'; cv.font = font(12); cv.fillText(S().scale(num(top, 1)), 6, Hh - 4);
  }
  function drawPlot() {
    const W = PW, Hh = PH, fg = css('--fg'), muted = css('--muted'), cols = [css('--a'), css('--b')];
    cp.clearRect(0, 0, W, Hh);
    let m = 0.01; for (const w of worlds) for (const [, e] of w.E) m = Math.max(m, Math.abs(e));
    const L0 = narrow ? 8 : 50, x = (t) => L0 + (W - L0 - 10) * t / T_END, y = (e) => Hh / 2 - (Hh / 2 - 22) * e / m;
    cp.strokeStyle = muted; cp.setLineDash([5, 5]); cp.beginPath(); cp.moveTo(L0, y(0)); cp.lineTo(W - 10, y(0)); cp.stroke(); cp.setLineDash([]);
    worlds.forEach((w, i) => { cp.strokeStyle = cols[i]; cp.lineWidth = 2; cp.beginPath(); w.E.forEach(([t, e], k) => (k ? cp.lineTo(x(t), y(e)) : cp.moveTo(x(t), y(e)))); cp.stroke(); });
    cp.fillStyle = fg; cp.font = font(12); cp.textAlign = 'start';
    cp.fillText(`+${fmtJ(m)}`, 4, 14); cp.fillText(`−${fmtJ(m)}`, 4, Hh - 4);
    cp.textAlign = 'end'; cp.fillText(S().energy, W - 6, 14);
    cp.fillText(`${T_END} s`, W - 6, Hh - 4);
  }
  const fmtJ = (e) => (e >= 1 ? `${num(e, 1)} J` : e >= 0.001 ? `${num(e * 1000, 1)} mJ` : `${num(e * 1e6, 0)} µJ`);
  function readout() {
    const gain = worlds.map((w) => Math.max(0, ...w.E.map(([, e]) => e)));
    $('readout').textContent = S().read(fmtJ(gain[0]), fmtJ(gain[1]), num(worlds[0].peak * 100, 1), num(worlds[1].peak * 100, 1));
  }

  function frame(now) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
    if (worlds[0].t < T_END) {
      acc += dt;
      while (acc >= H && worlds[0].t < T_END) { acc -= H; for (const w of worlds) { step(w); if (Math.round(w.t / H) % 6 === 0) w.E.push([w.t, energy(w) - E0]); } }
    }
    drawView(); drawPlot(); readout();
    requestAnimationFrame(frame);
  }
  reset();
  requestAnimationFrame(frame);
})();

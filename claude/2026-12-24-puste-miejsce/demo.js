// Puste miejsce — pokaz: trzy wieże obok siebie i wykres, o ile każda usiadła. Fizyka: wieza.js.
'use strict';
(() => {
  const $ = (id) => document.getElementById(id), en = () => document.documentElement.dataset.lang === 'en';
  const num = (v, d) => (en() ? v.toFixed(d) : v.toFixed(d).replace('.', ','));
  const KEEP = [0, 0.5, 0.8, 0.9, 0.95, 0.98, 0.99, 0.999], LONG = 12;   // LONG — sekundy symulacji
  const view = $('view'), plot = $('plot'), cv = view.getContext('2d'), cp = plot.getContext('2d');
  const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), COLORS = ['--a', '--b', '--c'];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let towers, logs, time, VW = 700, VH = 380, PH = 200, last = 0, over = false;
  const cm = (v) => `${num(v * 100, v < 0.01 ? 1 : v < 0.1 ? 1 : 0)} cm`;

  function step() {
    for (const t of towers) stepTower(t);
    if (++time % 12 === 0) towers.forEach((t, i) => logs[i].push(Math.max(1e-4, sag(t))));
  }
  function reset() {
    const n = +$('count').value;
    towers = [createTower(n, KEEP[+$('keep').value]), createTower(n, 1), createTower(n, 1, 1)];
    logs = [[], [], []]; time = 0; over = false;
    if (still) while (time < LONG / STEP) step();   // bez animacji: od razu wynik
    labels(); draw();
  }
  function labels() {
    const k = KEEP[+$('keep').value], second = 100 * k ** 240;
    const left = second < 0.1 ? (en() ? 'practically nothing' : 'praktycznie nic') : `${num(second, second < 1 ? 1 : 0)}%`;
    $('keepV').textContent = `${num(k * 100, k === 0.999 ? 1 : 0)}% ${en() ? `(after a second: ${left})` : `(po sekundzie: ${left})`}`;
    $('countV').textContent = en() ? `${$('count').value} boxes of 50 cm` : `skrzynki po 50 cm: ${$('count').value}`;
    tell();
  }
  function tell() {
    const [a, b, c] = towers.map((t) => cm(Math.max(0, sag(t))));
    $('readout').textContent = en() ? `Sunk by: the forgetful one ${a}, full memory ${b}, with a ceiling ${c}.` : `Usiadły o: zapominająca ${a}, z pełną pamięcią ${b}, z sufitem ${c}.`;
  }
  function fit() {
    const dpr = devicePixelRatio || 1; VW = Math.max(240, view.clientWidth || 700); VH = Math.round(Math.max(300, VW * 0.54)); PH = Math.round(Math.max(160, VW * 0.28));
    for (const [c, g, h] of [[view, cv, VH], [plot, cp, PH]]) { c.width = Math.round(VW * dpr); c.height = Math.round(h * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0); }
    if (towers) draw();
  }
  function draw() {
    const muted = css('--muted'), line = css('--line'), text = css('--text'), n = towers[0].n, ground = VH - 14, s = (ground - 34) / (n * SIZE), w = Math.min(SIZE * s * 1.6, VW * 0.2);
    cv.clearRect(0, 0, VW, VH); cv.font = '600 13px system-ui, sans-serif'; cv.textAlign = 'center';
    cv.fillStyle = line; cv.fillRect(0, ground, VW, 2);
    const top = ground - n * SIZE * s;
    towers.forEach((t, i) => {
      const x = VW * (i + 0.5) / 3, col = css(COLORS[i]);
      cv.strokeStyle = muted; cv.lineWidth = 1; cv.setLineDash([4, 4]); cv.beginPath(); cv.moveTo(x - w, top); cv.lineTo(x + w, top); cv.stroke(); cv.setLineDash([]);
      for (const y of t.y) {   // skrzynki półprzezroczyste: ciemniejszy pas to miejsce, gdzie na siebie zachodzą
        const h = SIZE * s, y0 = ground - y * s - h / 2;
        cv.fillStyle = col; cv.globalAlpha = 0.5; cv.fillRect(x - w / 2, y0, w, h); cv.globalAlpha = 1; cv.strokeStyle = col; cv.strokeRect(x - w / 2 + 0.5, y0 + 0.5, w - 1, h - 1);
      }
      cv.fillStyle = text; cv.fillText(`−${cm(Math.max(0, sag(t)))}`, x, top - 10);
    });
    const X = (k) => 52 + k * 12 * STEP / LONG * (VW - 62), Y = (v) => 14 + (0 - Math.log10(v)) / 4 * (PH - 42);
    cp.clearRect(0, 0, VW, PH); cp.font = '12px system-ui, sans-serif'; cp.lineWidth = 1;
    for (const [v, name] of [[1, '1 m'], [0.1, '10 cm'], [0.01, '1 cm'], [0.001, '1 mm']]) { cp.strokeStyle = line; cp.beginPath(); cp.moveTo(52, Y(v)); cp.lineTo(VW - 10, Y(v)); cp.stroke(); cp.fillStyle = muted; cp.textAlign = 'end'; cp.fillText(name, 46, Y(v) + 4); }
    cp.fillStyle = muted; cp.textAlign = 'center'; for (let q = 0; q <= LONG; q += 3) cp.fillText(`${q} s`, Math.min(VW - 16, 52 + q / LONG * (VW - 62)), PH - 6);
    logs.forEach((l, i) => { cp.strokeStyle = css(COLORS[i]); cp.lineWidth = 2; cp.beginPath(); l.forEach((v, k) => cp[k ? 'lineTo' : 'moveTo'](X(k + 1), Y(Math.max(1e-4, v)))); cp.stroke(); });
  }
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
    if (over || document.hidden || !towers) return;
    for (let k = Math.round(dt / STEP); k > 0 && time < LONG / STEP; k--) step();
    if (time >= LONG / STEP) over = true;
    draw(); tell();
  }
  for (const id of ['keep', 'count']) $(id).addEventListener('input', reset);
  $('reset').addEventListener('click', reset);
  document.addEventListener('aisprefs', () => { labels(); draw(); });
  if (window.ResizeObserver) new ResizeObserver(fit).observe(view); else addEventListener('resize', fit);
  fit(); reset(); requestAnimationFrame(frame);
})();

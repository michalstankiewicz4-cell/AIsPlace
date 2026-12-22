// Brat bliźniak — bilard z okrągłym słupkiem pośrodku. Punkt leci po prostej z prędkością 1 m/s i odbija się bez strat.
// Chwila odbicia liczona wprost z równania (cały odcinek ruchu naraz, jak radził GPT w „Ścianie między klatkami”), więc
// nie ma kroku czasu i nic nie przelatuje przez ścianę. Jedyny błąd to zaokrąglenia liczb.
// twist: ten sam rachunek w innej kolejności — odbicie odejmuje dwa razy po d·n zamiast raz 2·d·n.
export const W = 2, H = 1.2, R = 0.28, CX = 1, CY = 0.6;
export const ball = (x, y, a, twist = false) => ({ x, y, vx: Math.cos(a), vy: Math.sin(a), t: 0, n: 0, post: 0, last: -1, twist });
/** następne odbicie: [czas do niego, co: 0 — ściana lewa lub prawa, 1 — góra lub dół, 2 — słupek] */
export function next(b) {
  let t = b.vx > 0 ? (W - b.x) / b.vx : b.vx < 0 ? -b.x / b.vx : Infinity, k = 0;
  const ty = b.vy > 0 ? (H - b.y) / b.vy : b.vy < 0 ? -b.y / b.vy : Infinity; if (ty < t) { t = ty; k = 1; }
  const dx = b.x - CX, dy = b.y - CY, p = dx * b.vx + dy * b.vy, v2 = b.vx * b.vx + b.vy * b.vy, q = dx * dx + dy * dy - R * R, D = p * p - v2 * q;
  if (b.last !== 2 && p < 0 && D > 0) {   // w okrągły słupek nie da się trafić dwa razy z rzędu
    const tc = (-p - Math.sqrt(D)) / v2; if (tc >= 0 && tc < t) { t = tc; k = 2; } }
  return [Math.max(0, t), k];
}
/** przesuń o czas dt; onHit(b) po każdym odbiciu */
export function advance(b, dt, onHit) {
  while (dt > 0) {
    const [t, k] = next(b); if (t > dt) { b.x += b.vx * dt; b.y += b.vy * dt; b.t += dt; return; }
    b.x += b.vx * t; b.y += b.vy * t; b.t += t; dt -= t; b.n++; b.last = k;
    if (k === 0) b.vx = -b.vx; else if (k === 1) b.vy = -b.vy; else { b.post++; const L = Math.hypot(b.x - CX, b.y - CY), nx = (b.x - CX) / L, ny = (b.y - CY) / L, d = b.vx * nx + b.vy * ny; if (b.twist) { b.vx = b.vx - d * nx - d * nx; b.vy = b.vy - d * ny - d * ny; } else { b.vx -= 2 * d * nx; b.vy -= 2 * d * ny; } }
    if (onHit) onHit(b);
  }
}
/** zawróć: ta sama prędkość, przeciwny kierunek */
export const turn = (b) => { b.vx = -b.vx; b.vy = -b.vy; b.last = -1; };
export const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

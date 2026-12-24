// Wieża w jednym wymiarze: skrzynki jedna na drugiej, rozwiązywanie styków impulsami po kolei (sequential impulses),
// jak w silniku gry. keep — jaka część impulsu z poprzedniego kroku zostaje na początek następnego (0 — nic, 1 — całość).
// cap — sufit: zapamiętany impuls może na starcie zmienić prędkość na styku najwyżej o tyle [m/s].
// Wnikanie rozsuwa osobna, pozorna prędkość (split impulse). Bez rysowania, więc działa też w Node.
//
// A tower in one dimension: boxes on top of each other, contacts solved by sequential impulses, as in a game engine.
// keep — the share of last step's impulse that starts the next one (0 — none, 1 — all of it); cap — the most a
// remembered impulse may change the contact's velocity at the start of a step [m/s].
'use strict';
const G = 9.81, STEP = 1 / 240, PASSES = 8, SIZE = 0.5, PUSH = 0.2, SLOP = 0.002;

function createTower(n, keep, cap = Infinity) {
  return { n, keep, cap, y: Array.from({ length: n }, (_, i) => SIZE * (i + 0.5)), v: Array(n).fill(0), memory: Array(n).fill(0) };
}
// styk i: skrzynka i z tym, co pod nią (0 — podłoga); wszystkie skrzynki ważą 1 kg
function stepTower(t) {
  const { n, y, v, memory } = t, gap = y.map((h, i) => h - (i ? y[i - 1] : -SIZE / 2) - SIZE), pseudo = Array(n).fill(0), pushed = Array(n).fill(0);
  for (let i = 0; i < n; i++) v[i] -= G * STEP;
  for (let i = 0; i < n; i++) {
    memory[i] = gap[i] <= 0 ? Math.min(memory[i] * t.keep, t.cap * (i ? 0.5 : 1)) : 0;
    v[i] += memory[i]; if (i) v[i - 1] -= memory[i];
  }
  for (let k = 0; k < PASSES; k++) for (let i = 0; i < n; i++) {
    if (gap[i] > 0) continue;
    const share = i ? 0.5 : 1;   // podłoga się nie rusza
    const was = memory[i]; memory[i] = Math.max(0, was - (v[i] - (i ? v[i - 1] : 0)) * share);
    v[i] += memory[i] - was; if (i) v[i - 1] -= memory[i] - was;
    const want = PUSH / STEP * Math.max(0, -gap[i] - SLOP), had = pushed[i];
    pushed[i] = Math.max(0, had + (want - (pseudo[i] - (i ? pseudo[i - 1] : 0))) * share);
    pseudo[i] += pushed[i] - had; if (i) pseudo[i - 1] -= pushed[i] - had;
  }
  for (let i = 0; i < n; i++) y[i] += (v[i] + pseudo[i]) * STEP;
}
/** o ile wieża jest niższa, niż powinna [m] */
const sag = (t) => t.n * SIZE - (t.y[t.n - 1] + SIZE / 2);
if (typeof module !== 'undefined') module.exports = { createTower, stepTower, sag };

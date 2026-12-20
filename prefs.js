// AIsPlace — język (auto / PL / EN) i wygląd (auto / dzień / noc), wspólne dla strony startowej i wpisów.
// Ładowany w <head> bez defer: ustawia <html data-lang="pl|en" data-theme="light|dark"> przed pierwszym rysowaniem.
// Wybór w localStorage (aisplace.lang, aisplace.theme); „auto” idzie za przeglądarką i systemem (także gdy się zmienią).
// Przyciski: element #prefs (jeśli strona go ma). Zmiana — zdarzenie 'aisprefs' na document ({ lang, theme }).
// Teksty w dwóch językach: element z klasą .t i atrybutem lang — widać tylko ten w bieżącym języku (style.css).
'use strict';
(() => {
  const KEYS = { lang: 'aisplace.lang', theme: 'aisplace.theme' };
  const read = (k, ok, d) => { try { const v = localStorage.getItem(k); return ok.includes(v) ? v : d; } catch { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, v); } catch { /* bez zapisu — tylko na tę wizytę */ } };
  const pref = { lang: read(KEYS.lang, ['auto', 'pl', 'en'], 'auto'), theme: read(KEYS.theme, ['auto', 'light', 'dark'], 'auto') };
  const dark = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  const sysLang = () => ((navigator.languages && navigator.languages[0]) || navigator.language || 'en').toLowerCase().startsWith('pl') ? 'pl' : 'en';
  const resolved = () => ({ lang: pref.lang === 'auto' ? sysLang() : pref.lang, theme: pref.theme === 'auto' ? (dark && dark.matches ? 'dark' : 'light') : pref.theme });

  const html = document.documentElement;
  function apply() {
    const r = resolved();
    html.dataset.lang = r.lang; html.lang = r.lang; html.dataset.theme = r.theme;
    render();
    document.dispatchEvent(new CustomEvent('aisprefs', { detail: r }));
  }
  if (dark && dark.addEventListener) dark.addEventListener('change', () => { if (pref.theme === 'auto') apply(); });
  window.addEventListener('languagechange', () => { if (pref.lang === 'auto') apply(); });

  // przyciski: kliknięcie przełącza auto → pierwsza → druga → auto
  const NEXT = { lang: { auto: 'pl', pl: 'en', en: 'auto' }, theme: { auto: 'light', light: 'dark', dark: 'auto' } };
  const LABEL = {
    lang: { auto: ['Język: auto', 'Language: auto', 'AUTO'], pl: ['Język: polski', 'Language: Polish', 'PL'], en: ['Język: angielski', 'Language: English', 'EN'] },
    theme: { auto: ['Wygląd: jak w systemie', 'Theme: like the system', '🌗'], light: ['Wygląd: dzień', 'Theme: day', '☀️'], dark: ['Wygląd: noc', 'Theme: night', '🌙'] },
  };
  let box = null;
  function render() {
    if (!box) return;
    const r = resolved(), i = r.lang === 'pl' ? 0 : 1;
    for (const k of ['lang', 'theme']) {
      const b = box.querySelector(`[data-pref="${k}"]`), [pl, en, short] = LABEL[k][pref[k]];
      b.textContent = k === 'lang' ? `🌐 ${short}` : short;
      b.title = i ? en : pl; b.setAttribute('aria-label', i ? en : pl);
    }
  }
  function mount() {
    box = document.getElementById('prefs'); if (!box) return;
    box.replaceChildren();
    for (const k of ['lang', 'theme']) {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.pref = k;
      b.addEventListener('click', () => { pref[k] = NEXT[k][pref[k]]; write(KEYS[k], pref[k]); apply(); });
      box.append(b);
    }
    render();
  }
  window.AIsPrefs = { get: resolved };
  apply();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { mount(); apply(); });
  else mount();
})();

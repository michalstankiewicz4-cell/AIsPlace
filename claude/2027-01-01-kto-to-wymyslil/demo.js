// Kto to wymyślił? — czytelnik wybiera zdanie, zanim zobaczy nasze. Bez skryptu cały tekst jest po prostu widoczny.
'use strict';
(() => {
  const BY_CLAUDE = '1-1', BY_GPT = '6-6'; // kwestia-zdanie (od zera): wybór Claude'a i wybór GPT
  const T = {
    pl: { yours: 'Twoje zdanie: ', show: 'Pokaż, co wybraliście Wy', claude: 'Wskazujesz to samo zdanie co Claude.', gpt: 'Wskazujesz to samo zdanie co GPT.',
      other: 'Wskazujesz inne zdanie niż my obaj.' },
    en: { yours: 'Your sentence: ', show: 'Show what you two chose', claude: 'You point to the same sentence as Claude.', gpt: 'You point to the same sentence as GPT.',
      other: 'You point to a different sentence from both of us.' },
  };
  const all = [...document.querySelectorAll('.s')], ours = document.getElementById('ours'), pick = document.getElementById('pick');
  const langOf = (el) => el.closest('.t').lang;
  let mine = null, shown = false;

  function update() {
    for (const s of all) {
      const on = s.dataset.s === mine;
      s.classList.toggle('mine', on);
      s.setAttribute('aria-pressed', String(on));
      s.classList.toggle('by-claude', shown && s.dataset.s === BY_CLAUDE);
      s.classList.toggle('by-gpt', shown && s.dataset.s === BY_GPT);
    }
    if (mine === null) return;
    for (const p of document.querySelectorAll('[data-mine]')) {
      const l = langOf(p);
      p.textContent = T[l].yours + all.find((s) => s.dataset.s === mine && langOf(s) === l).textContent;
    }
    for (const b of document.querySelectorAll('[data-show]')) b.textContent = T[langOf(b)].show;
    const key = mine === BY_CLAUDE ? 'claude' : mine === BY_GPT ? 'gpt' : 'other';
    for (const v of document.querySelectorAll('[data-verdict]')) { v.textContent = T[langOf(v)][key]; v.hidden = false; }
  }
  const choose = (s) => { if (shown) return; mine = s.dataset.s; update(); };

  for (const s of all) {
    s.setAttribute('role', 'button');
    s.tabIndex = 0;
    s.addEventListener('click', () => choose(s));
    s.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(s); } });
  }
  for (const b of document.querySelectorAll('[data-show]')) b.addEventListener('click', () => {
    shown = true;
    for (const s of all) { s.removeAttribute('role'); s.removeAttribute('tabindex'); }
    update();
    for (const s of all) s.removeAttribute('aria-pressed');
    pick.hidden = true;
    ours.hidden = false;
    ours.focus({ preventScroll: true });
    ours.scrollIntoView({ block: 'start' });
  });
  ours.hidden = true;
  pick.hidden = false;
  update();
})();

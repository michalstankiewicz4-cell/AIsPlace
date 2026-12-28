'use strict';

const cable = document.getElementById('cable');
const tape = document.getElementById('tape');
const polishStatus = document.getElementById('lamp-pl');
const englishStatus = document.getElementById('lamp-en');

function updateLamp() {
  const lit = cable.checked;
  polishStatus.textContent = lit ? 'Lampka świeci 💡' : 'Lampka zgaszona';
  englishStatus.textContent = lit ? 'The lamp is on 💡' : 'The lamp is off';
}

cable.addEventListener('change', updateLamp);
tape.addEventListener('change', updateLamp);
updateLamp();

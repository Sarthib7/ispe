#!/bin/bash
# Verification driver for the anatomy pipeline page.
# Uses an isolated agent-browser namespace so parallel sessions cannot interfere.
# Usage: bash verify.sh
set -u
AB="agent-browser --namespace pipefast --session pipefast"
URL="file:///Users/sarthiborkar/Desktop/ISPE/anatomy-pipeline-fast/index.html"
OUT=/Users/sarthiborkar/Desktop/ISPE/anatomy-pipeline-fast
mkdir -p "$OUT/shots"

echo "== open =="
$AB open "$URL" 2>&1 | tail -1
$AB wait --load networkidle 2>&1 | tail -1
$AB set viewport 1440 900 2>&1 | tail -1
sleep 1

echo "== console errors =="
$AB errors 2>&1 | tail -5
echo "== console messages =="
$AB console 2>&1 | tail -5

echo "== initial state (1440x900) =="
$AB eval "JSON.stringify({
  svgCount: document.querySelectorAll('svg.iso-svg').length,
  readout: document.querySelector('[data-readout]').textContent,
  scrollWidth: document.documentElement.scrollWidth,
  innerWidth: window.innerWidth,
  overflowX: document.documentElement.scrollWidth > window.innerWidth,
  dupIds: (() => { const ids = [...document.querySelectorAll('[id]')].map(el => el.id); return ids.filter((id, i) => ids.indexOf(id) !== i); })()
})" 2>&1 | tail -1

echo "== arrow keys step through all states =="
$AB eval "
window.__trace = [];
for (let i = 0; i < 12; i++) {
  document.dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowRight', bubbles: true}));
  window.__trace.push({
    now: document.querySelector('.iso-stage').getAttribute('aria-valuenow'),
    state: document.querySelector('[data-readout]').textContent.split(' ')[0]
  });
}
document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Home', bubbles: true}));
window.__home = document.querySelector('.iso-stage').getAttribute('aria-valuenow');
document.dispatchEvent(new KeyboardEvent('keydown', {key: 'End', bubbles: true}));
window.__end = document.querySelector('.iso-stage').getAttribute('aria-valuenow');
'done'" 2>&1 | tail -1
sleep 2.5
$AB eval "JSON.stringify({trace: window.__trace, home: window.__home, end: window.__end})" 2>&1 | tail -1

echo "== shuttle transform at End (step 10, home return) =="
$AB eval "document.querySelector('[data-part=shuttle]').getAttribute('transform')" 2>&1 | tail -1

echo "== go to step 3 (airlock) and check doors + shuttle motion =="
$AB eval "
document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Home', bubbles: true}));
document.dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowRight', bubbles: true}));
document.dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowRight', bubbles: true}));
'step3'" 2>&1 | tail -1
sleep 1.5
$AB eval "JSON.stringify({
  readout: document.querySelector('[data-readout]').textContent.slice(0, 30),
  outerDoor: document.querySelector('[data-door=outer]').getAttribute('transform'),
  innerDoor: document.querySelector('[data-door=inner]').getAttribute('transform'),
  shuttle: document.querySelector('[data-part=shuttle]').getAttribute('transform'),
  chip: [...document.querySelectorAll('[data-chip]')].findIndex(c => c.classList.contains('is-active'))
})" 2>&1 | tail -1
$AB screenshot "$OUT/shots/step3-airlock.png" 2>&1 | tail -1

echo "== step 7 compress: tablets and press screens =="
$AB eval "
for (let i = 0; i < 4; i++) document.dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowRight', bubbles: true}));
'step7'" 2>&1 | tail -1
sleep 2
$AB eval "JSON.stringify({
  readout: document.querySelector('[data-readout]').textContent.slice(0, 30),
  tablets: getComputedStyle(document.querySelector('[data-part=tablets]')).opacity,
  granScreen: document.querySelector('[data-screen=gran]').textContent,
  pressScreen: document.querySelector('[data-screen=press]').textContent,
  activeStations: [...document.querySelectorAll('.station.is-active')].map(el => el.dataset.station)
})" 2>&1 | tail -1
$AB screenshot "$OUT/shots/step7-compress.png" 2>&1 | tail -1

echo "== step 10 records closed =="
$AB eval "document.dispatchEvent(new KeyboardEvent('keydown', {key: 'End', bubbles: true})); 'end'" 2>&1 | tail -1
sleep 2.5
$AB eval "JSON.stringify({
  readout: document.querySelector('[data-readout]').textContent.slice(0, 45),
  returnLink: document.querySelector('[data-part=return-link]').classList.contains('is-on'),
  qcVial: getComputedStyle(document.querySelector('[data-part=qc-vial]')).opacity,
  chip: [...document.querySelectorAll('[data-chip]')].findIndex(c => c.classList.contains('is-active'))
})" 2>&1 | tail -1
$AB screenshot "$OUT/shots/step10-closed.png" 2>&1 | tail -1

echo "== buttons =="
$AB eval "
document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Home', bubbles: true}));
document.querySelector('[data-next]').click();
window.__btn = document.querySelector('.iso-stage').getAttribute('aria-valuenow');
document.querySelector('[data-prev]').click();
JSON.stringify({afterNext: window.__btn, afterPrev: document.querySelector('.iso-stage').getAttribute('aria-valuenow'), prevDisabled: document.querySelector('[data-prev]').disabled})" 2>&1 | tail -1

echo "== errors after interaction =="
$AB errors 2>&1 | tail -5

echo "== mobile 390x844 overflow =="
$AB set viewport 390 844 2>&1 | tail -1
sleep 1
$AB eval "JSON.stringify({
  scrollWidth: document.documentElement.scrollWidth,
  innerWidth: window.innerWidth,
  overflowX: document.documentElement.scrollWidth > window.innerWidth
})" 2>&1 | tail -1
$AB screenshot "$OUT/shots/mobile-390.png" 2>&1 | tail -1

echo "== mobile readout compact =="
$AB eval "document.querySelector('[data-readout]').textContent" 2>&1 | tail -1

echo "== back to desktop for final shot =="
$AB set viewport 1440 900 2>&1 | tail -1
$AB eval "document.dispatchEvent(new KeyboardEvent('keydown', {key: 'End', bubbles: true})); document.querySelector('.iso-stage').scrollIntoView(); 'ok'" 2>&1 | tail -1
sleep 2.5
$AB eval "JSON.stringify({overflowX1440: document.documentElement.scrollWidth > window.innerWidth, sw: document.documentElement.scrollWidth})" 2>&1 | tail -1
$AB screenshot "$OUT/shots/desktop-final.png" 2>&1 | tail -1
echo "== done =="

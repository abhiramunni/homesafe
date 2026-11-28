/* HomeSafe QA — headless jsdom, no external resources.
   Ground truth (verified by hand, 28 Nov 2026; VM date is 28 Nov 2026):
   - Audit: 36 checks total (5+5+4+4+5+5+4+4). Done: 15
     (doors 3, windows 2, keys 2, lights 1, valuables 2, fire 2, water 2,
     neighbours 1). Score 15/36 = 41.67% -> 42%. Grade A FEW GAPS.
     Ring C = 2*pi*54 = 339.3; dashoffset = 339.3*(1-15/36) = 197.9.
     Weakest area: Lights & looking lived-in 1/4 (25%, tied with
     Neighbours 1/4 — Lights comes first in order).
   - Toggle d4 (doors 3->4): 16/36 = 44.44% -> 44%;
     dashoffset = 339.3*(1-16/36) = 188.5.
   - Away trip: Ooty road trip, dep Fri 19 Dec 2026, ret Sun 27 Dec 2026
     -> 8 nights, 21 calendar days to go from 28 Nov. Away jobs 2/8 (25%).
     Toggle a1 -> 3/8, bar 38% (3/8 = 37.5 -> 38).
   - Valuables: laptop 85000 + gold 60000 + camera 45000 + watch 18000
     = 208000 total; at home 148000; locker 60000.
   - Emergency: 6 cards (112/100/101/108/1906/1912). ICE: 2. Signs: 4.
     Guides: 6. Areas: 8.
*/
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('/home/hatch/workspace/publish/washkit/node_modules/jsdom');

const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => {
  const msg = e.detail && e.detail.stack ? e.detail.stack.split('\n')[0] : e.message;
  if (/Could not load|getContext|Not implemented/.test(msg)) return;
  errors.push('jsdomError: ' + msg);
});
vc.on('error', e => errors.push('console.error: ' + (e && e.message ? e.message : e)));

let pass = 0, fail = 0;
let document, window;
function ok(cond, label) {
  if (cond) { pass++; }
  else { fail++; console.log('FAIL: ' + label); }
}
function eq(a, b, label) { ok(a === b, label + ' (got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b) + ')'); }
function txt(id) { const el = document.getElementById(id); return el ? el.textContent.trim() : null; }
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
const dom = new JSDOM(html, {
  url: 'https://abhiramunni.github.io/homesafe/',
  runScripts: 'dangerously',
  pretendToBeVisual: true,
  virtualConsole: vc
});
window = dom.window;
document = window.document;
const HS = window.HomeSafe;

/* --- structure --- */
ok(!/@@NEXT@@/.test(html), 'no @@NEXT@@ markers');
ok(!/\{\{HERO_IMG\}\}|\{\{FLATLAY_IMG\}\}/.test(html), 'no image placeholders');
eq((html.match(/data:image\/webp;base64/g) || []).length, 2, '2 embedded images');
ok(html.trimEnd().endsWith('</html>'), 'ends with </html>');
eq((html.match(/<style>/g) || []).length, 1, 'one <style>');
eq((html.match(/<script>/g) || []).length, 1, 'one <script>');
ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]/u.test(html), 'no pictographic emoji in source');
ok(!/[✓✕✔⚠♪★☆]/.test(html), 'no dingbat glyphs in source');
ok(html.indexOf('/[&<>"]/g') !== -1, 'esc regex present');
ok(html.indexOf('/[&<>"/]/g') === -1, 'no corrupted esc regex');
ok(!!HS, 'window.HomeSafe exposed');

/* --- score ground truth --- */
eq(txt('scorePct'), '42%', 'score 42%');
eq(txt('scoreGrade'), 'A FEW GAPS', 'grade A FEW GAPS');
eq(txt('scoreHead'), 'A few gaps — worth an hour this weekend.', 'score headline');
ok(txt('scoreLine').indexOf('15 of 36 checks') !== -1, 'score line 15 of 36');
ok(txt('scoreLine').indexOf('Lights & looking lived-in — 1 of 4') !== -1, 'weakest area lights 1/4');
eq(document.getElementById('scoreRing').getAttribute('stroke-dashoffset'), '197.9', 'ring dashoffset 197.9');
eq(txt('scoreChipTxt'), 'Score 42%', 'chip score 42%');
eq(txt('statScore'), '42%', 'stat score 42%');
eq(txt('statScoreSub'), '15 of 36 checks done', 'stat score sub');
eq(HS.totals().total, 36, 'totals total 36');
eq(HS.totals().done, 15, 'totals done 15');
eq(HS.weakestArea().a.id, 'lights', 'weakest area id lights');

/* --- per-area pcts --- */
const pcts = {};
document.querySelectorAll('#areaList .area').forEach(a => {
  pcts[a.getAttribute('data-area')] = a.querySelector('.pct').textContent;
});
eq(pcts.doors, '60%', 'doors 60%');
eq(pcts.windows, '40%', 'windows 40%');
eq(pcts.keys, '50%', 'keys 50%');
eq(pcts.lights, '25%', 'lights 25%');
eq(pcts.valuables, '40%', 'valuables 40%');
eq(pcts.fire, '40%', 'fire 40%');
eq(pcts.water, '50%', 'water 50%');
eq(pcts.neighbours, '25%', 'neighbours 25%');
eq(document.querySelectorAll('#areaList .area').length, 8, '8 areas');
eq(document.querySelectorAll('#areaList .a-chk').length, 36, '36 checks rendered');
ok(document.querySelector('#areaList .area[data-area="doors"]').classList.contains('open'), 'first area open by default');

/* --- away ground truth --- */
eq(txt('tripName'), 'Ooty road trip', 'trip name');
eq(txt('tripDates'), 'Leaving Sat, 19 Dec 2026 · Back Sun, 27 Dec 2026 · 8 nights away', 'trip dates line');
eq(txt('cdD'), '21', 'countdown days 21');
eq(txt('statAway'), '21 days', 'stat away 21 days');
eq(txt('statAwaySub'), 'Ooty road trip · 19 Dec', 'stat away sub');
eq(txt('statAwayChk'), '2 / 8', 'away checklist 2/8');
eq(txt('awayProgTxt'), '2 of 8 away jobs done — 6 left before you leave.', 'away progress text');
eq(document.getElementById('awayBar').style.width, '25%', 'away bar 25%');
eq(document.querySelectorAll('#awayList .chk').length, 8, '8 away jobs');

/* --- valuables ground truth --- */
eq(txt('valTotal'), '₹2,08,000', 'valuables total 208000');
eq(txt('statVal'), '₹1,48,000', 'stat valuables at home 148000');
eq(txt('statValSub'), '₹60,000 safe in the locker', 'stat valuables sub');
eq(txt('insAtHome'), '₹1,48,000', 'insurance at-home 148000');
eq(document.querySelectorAll('#valList .row').length, 4, '4 valuable rows');
ok(txt('insTxt').indexOf('No home insurance on file') !== -1, 'insurance callout');

/* --- emergency / signs / guides --- */
eq(document.querySelectorAll('#emGrid .em-card').length, 6, '6 emergency cards');
ok(document.querySelector('#emGrid').textContent.indexOf('112') !== -1, '112 present');
ok(document.querySelector('#emGrid').textContent.indexOf('1906') !== -1, '1906 present');
eq(document.querySelectorAll('#iceList .ice-row').length, 2, '2 ICE contacts');
eq(document.querySelectorAll('#signGrid .sign').length, 4, '4 signs');
eq(document.querySelectorAll('#guideGrid .guide').length, 6, '6 guides');
eq(document.getElementById('homeName').value, 'My BTM flat', 'home name default');

/* --- interaction: toggle a check via its checkbox input (d4) --- */
document.querySelector('[data-chk="doors:d4"] input').click();
eq(txt('scorePct'), '44%', 'after d4, score 44%');
eq(document.getElementById('scoreRing').getAttribute('stroke-dashoffset'), '188.5', 'after d4, ring 188.5');
eq(txt('statScoreSub'), '16 of 36 checks done', 'after d4, 16/36');
document.querySelector('[data-chk="doors:d4"] input').click();
eq(txt('scorePct'), '42%', 'after d4 untick, score back to 42%');

/* --- interaction: label click toggles exactly once (FairDeal class) --- */
document.querySelector('[data-chk="windows:w2"]').click();
eq(txt('scorePct'), '44%', 'label click w2 -> 44% (single toggle)');
document.querySelector('[data-chk="windows:w2"]').click();
eq(txt('scorePct'), '42%', 'label click w2 again -> 42%');

/* --- interaction: area accordion --- */
document.querySelector('[data-toggle="windows"]').click();
ok(document.querySelector('#areaList .area[data-area="windows"]').classList.contains('open'), 'windows area opens');
document.querySelector('[data-toggle="windows"]').click();
ok(!document.querySelector('#areaList .area[data-area="windows"]').classList.contains('open'), 'windows area closes');

/* --- interaction: away toggle --- */
document.querySelector('[data-away="a1"] input').click();
eq(txt('statAwayChk'), '3 / 8', 'after a1, away 3/8');
eq(document.getElementById('awayBar').style.width, '38%', 'after a1, bar 38%');
document.querySelector('[data-away="a1"] input').click();
eq(txt('statAwayChk'), '2 / 8', 'after a1 untick, away 2/8');

/* --- interaction: add + delete a valuable --- */
document.getElementById('valName').value = 'Test bangle';
document.getElementById('valAmt').value = '1000';
document.getElementById('valWhere').value = 'home';
document.getElementById('valAddBtn').click();
eq(txt('valTotal'), '₹2,09,000', 'after add, total 209000');
eq(txt('statVal'), '₹1,49,000', 'after add, at home 149000');
eq(document.querySelectorAll('#valList .row').length, 5, '5 valuable rows after add');
const delBtn = document.querySelector('#valList .row:last-child [data-delval]');
delBtn.click();
eq(txt('valTotal'), '₹2,08,000', 'after delete, total back to 208000');

/* --- interaction: insurance toggle --- */
document.getElementById('insBtn').click();
ok(txt('insTxt').indexOf('Marked as insured') !== -1, 'insurance marked');
document.getElementById('insBtn').click();
ok(txt('insTxt').indexOf('No home insurance on file') !== -1, 'insurance unmarked');

/* --- interaction: guide sheet --- */
document.querySelector('[data-guide="0"]').click();
ok(document.getElementById('sheet').classList.contains('open'), 'guide sheet opens');
eq(txt('sheetTitle'), 'Deadbolt vs latch', 'guide sheet title');
document.getElementById('sheetX').click();
ok(!document.getElementById('sheet').classList.contains('open'), 'guide sheet closes');

/* --- interaction: trip edit --- */
document.getElementById('editTripBtn').click();
ok(document.getElementById('tripSheet').classList.contains('open'), 'trip sheet opens');
document.getElementById('tripDepIn').value = '2026-12-20';
document.getElementById('tripRetIn').value = '2026-12-28';
document.getElementById('tripSaveBtn').click();
eq(txt('cdD'), '22', 'after trip edit, countdown 22 days');
eq(txt('tripDates'), 'Leaving Sun, 20 Dec 2026 · Back Mon, 28 Dec 2026 · 8 nights away', 'after trip edit, dates line');
ok(!document.getElementById('tripSheet').classList.contains('open'), 'trip sheet closes after save');

/* --- interaction: intro skip opens coach --- */
ok(!document.getElementById('intro').classList.contains('hide'), 'intro visible at load');
document.getElementById('introSkip').click();
ok(document.getElementById('intro').classList.contains('hide'), 'intro hides on skip');
await sleep(700);
ok(document.getElementById('coach').classList.contains('open'), 'coach opens after intro');
eq(txt('coachTitle'), 'Your home has a score now', 'coach step 1 title');
document.getElementById('coachNext').click();
eq(txt('coachTitle'), 'Away Mode plans the trip', 'coach step 2 title');
document.getElementById('coachNext').click();
eq(txt('coachTitle'), 'Everything stays on your device', 'coach step 3 title');
eq(txt('coachNext'), 'Done', 'coach next becomes Done');
document.getElementById('coachNext').click();
ok(!document.getElementById('coach').classList.contains('open'), 'coach closes on Done');

/* --- interaction: copy summary (jsdom has no clipboard -> fallback path) --- */
document.getElementById('copyBtn').click();
eq(txt('toast'), 'Summary copied.', 'copy toast');

/* --- interaction: remove samples --- */
document.getElementById('removeSamplesBtn').click();
eq(document.querySelectorAll('#valList .row').length, 1, 'after remove samples, valuables ledger shows empty row');
ok(txt('valList').indexOf('No valuables listed yet') !== -1, 'valuables empty message');
eq(document.querySelectorAll('#iceList .ice-row').length, 0, 'after remove samples, ICE empty');
eq(txt('valTotal'), '₹0', 'after remove samples, total 0');

/* --- interaction: erase-all two-tap --- */
document.getElementById('eraseBtn').click();
eq(txt('eraseBtn'), 'Tap again to erase everything', 'erase arms on first tap');
document.getElementById('eraseBtn').click();
eq(txt('scorePct'), '42%', 'after erase, score back to 42%');
eq(txt('valTotal'), '₹2,08,000', 'after erase, valuables restored');
eq(txt('cdD'), '21', 'after erase, trip resets to seed 19 Dec -> 21 days');
})().then(() => {
  console.log('\nQA: ' + pass + ' passed, ' + fail + ' failed, ' + errors.length + ' jsdom errors');
  errors.forEach(e => console.log('JSERROR: ' + e));
  process.exit(fail || errors.length ? 1 : 0);
}).catch(e => { console.log('QA CRASH: ' + (e && e.stack || e)); process.exit(1); });

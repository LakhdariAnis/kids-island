// Scene C of the farm. How a scene is made: the top of a.js
(() => {
// A bottle of milk, and not a jug: a jug looks like a cup
SPRITES['c-milk'] = draw(16, 30, dot => {
  dot('k', 4, 0, 8, 5); dot('b', 5, 1, 6, 3); dot('c', 5, 1, 2, 3); dot('k', 3, 4, 10, 3); dot('w', 4, 5, 8, 2);
  for (let y = 7; y < 12; y++) { const x = Math.max(0, 3 - ((y - 6) >> 1)); dot('k', x, y, 16 - 2 * x); dot('w', x + 1, y, 14 - 2 * x); }
  dot('k', 0, 11, 16, 19); dot('w', 1, 11, 14, 18); dot('e', 12, 8, 2, 21); dot('e', 1, 27, 14, 2); dot('b', 1, 15, 14, 8); dot('B', 13, 15, 2, 8); dot('w', 7, 16, 2, 6); dot('w', 6, 18, 4, 3);
});
SPRITES['c-egg'] = draw(20, 25, dot => {
  for (const [c, d] of [['k', 0], ['s', 1]]) for (let y = d; y < 25 - d; y++) { const t = (y - 15) / (y < 15 ? 15.5 : 10.5), half = Math.round((10 - d) * Math.sqrt(1 - t * t)); dot(c, 10 - half, y, half * 2); if (c === 's') dot('d', 10 + Math.round(half * .4), y, Math.round(half * .6) * +(y > 11)); }
  dot('w', 6, 6, 3, 5); dot('w', 7, 5, 3, 2);
});
SPRITES['c-cup'] = draw(28, 22, dot => {
  dot('k', 19, 4, 9, 13); dot('r', 20, 5, 7, 11); dot('k', 20, 8, 4, 5); dot('.', 20, 9, 3, 3);
  dot('k', 0, 0, 21, 20); dot('k', 2, 20, 17, 2); dot('r', 1, 1, 19, 18); dot('R', 15, 4, 5, 15); dot('R', 3, 19, 15); dot('i', 1, 1, 19, 3); dot('I', 3, 2, 15, 2); dot('a', 1, 9, 19, 4); dot('A', 15, 9, 5, 4); dot('w', 3, 6, 2, 3);
});
// The same three, small, for the belt and the funnels
SPRITES['c-small-milk'] = draw(11, 19, dot => { dot('k', 2, 0, 7, 4); dot('b', 3, 1, 5, 2); dot('c', 3, 1, 1, 2); dot('k', 2, 4, 7, 2); dot('w', 3, 4, 5, 2); dot('k', 1, 5, 9, 2); dot('w', 2, 6, 7); dot('k', 0, 7, 11, 12); dot('w', 1, 7, 9, 11); dot('e', 8, 7, 2, 11); dot('b', 1, 10, 9, 5); dot('B', 9, 10, 1, 5); dot('w', 5, 11, 1, 3); });
SPRITES['c-small-egg'] = draw(13, 16, dot => { for (const [c, d] of [['k', 0], ['s', 1]]) for (let y = d; y < 16 - d; y++) { const t = (y - 9.5) / (y < 9.5 ? 10 : 7), half = (6.5 - d) * Math.sqrt(1 - t * t), x = Math.round(6.5 - half); dot(c, x, y, 13 - 2 * x); if (c === 's' && y > 7) dot('d', 9, y, Math.max(0, 4 - x)); } dot('w', 4, 4, 2, 3); });
SPRITES['c-small-cup'] = draw(18, 14, dot => { dot('k', 12, 3, 6, 8); dot('r', 13, 4, 4, 6); dot('k', 13, 5, 3, 4); dot('.', 13, 6, 2, 2); dot('k', 0, 0, 14, 14); dot('r', 1, 1, 12, 12); dot('R', 10, 3, 3, 10); dot('i', 1, 1, 12, 2); dot('a', 1, 6, 12, 3); dot('A', 10, 6, 3, 3); dot('w', 2, 4, 1, 2); });
SPRITES['c-splat'] = draw(24, 20, dot => { put2(dot, puffs(24, 20, [[7, 8, 6], [16, 8, 6], [11, 9, 7], [6, 14, 3.5], [17, 15, 3.5]], 'k', 'w', 'e', 'w'), 0, 0); put2(dot, disc(9, 'Y', 'y', 'Y', 'w'), 7, 4); });
SPRITES['c-heart'] = draw(11, 10, dot => { for (const [c, d] of [['k', 0], ['r', 1]]) { for (const x of [0, 5]) dot(c, x + d, 1 + d, 6 - 2 * d, 4); dot(c, 1 + d, d, 4 - 2 * d); dot(c, 6 + d, d, 4 - 2 * d); for (let i = 0; i < 6 - d; i++) dot(c, i + d, 4 + i, 11 - 2 * i - 2 * d); } dot('w', 2, 2, 2, 2); });
// What comes out of his mouth
SPRITES['c-burp'] = [0, 1].map(f => puffs(72, 40, [[16, 20 - f, 13], [34, 15 + f, 14], [54, 20 - f, 13], [26, 27, 11], [44, 27 + f, 11]], 'G', 'l', 'G', 'a'));
// The breakfast before and after, on the map
const tray = dot => { dot('k', 0, 24, 46, 7); dot('t', 1, 25, 44, 3); dot('N', 1, 28, 44, 2); };
SPRITES['c-tray'] = stack(46, 31, [SPRITES['c-small-milk'], 3, 6], [SPRITES['c-small-egg'], 17, 9], [SPRITES['c-small-cup'], 28, 11], [draw(46, 31, tray), 0, 0]);
SPRITES['c-tray-bad'] = stack(46, 31, [SPRITES['c-splat'], 2, 7], [[...SPRITES['c-small-cup']].reverse(), 27, 11], [draw(46, 31, tray), 0, 0]);
// The belt. Each frame the plates are one pixel further, --f in c.css picks the frame.
SPRITES['c-belt'] = Array.from({length:8}, (_, f) => draw(320, 14, dot => {
  dot('k', 0, 0, 320, 14); dot('4', 0, 1, 320, 4); dot('5', 0, 1, 320, 1); dot('r', 0, 6, 320, 2); dot('3', 0, 8, 320, 5);
  for (let x = f - 8; x < 320; x += 8) dot('3', x, 1, 1, 4);
  for (let x = 6; x < 320; x += 24) { dot('k', x, 8, 6, 5); dot('5', x + 1, 9, 4, 3); dot('k', x + 2, 10, 2, 1); }
}));
// The machine: a boiler with a face, three funnels on it. ok: it hums, shock: he is at the row, sick: it is broken
const machine = (mood, f) => draw(92, 74, dot => {
  for (const x of [18, 46, 74]) { for (let y = 0; y < 9; y++) { const half = 12 - (y > 2 ? Math.round((y - 2) * .8) : 0); dot('k', x - half, y + 10, half * 2); if (y) dot('y', x - half + 1, y + 10, half * 2 - 2); dot('Y', x + 2, y + 10, Math.max(0, half - 3)); } dot('k', x - 11, 10, 22, 2); }
  dot('k', 3, 19, 86, 51); dot('k', 1, 22, 90, 45); dot('I', 4, 20, 84, 49); dot('I', 2, 23, 88, 43); dot('i', 4, 20, 84, 3); dot('i', 2, 23, 3, 40); dot('4', 82, 24, 8, 42); dot('4', 4, 64, 84, 5);
  for (const x of [8, 78]) for (const y of [25, 59]) { dot('k', x, y, 3, 3); dot('5', x, y, 2, 2); }
  dot('k', 8, 70, 14, 4); dot('k', 70, 70, 14, 4);
  dot('k', 40, 22, 12, 6); dot({ok:'l', shock:'y', sick:f % 2 ? 'r' : 'R'}[mood], 41, 23, 10, 4);   // the lamp
  // the eyes are two glass clocks
  for (const [i, x] of [16, 54].entries()) {
    put2(dot, disc(22, 'k', 'w', 'e', 'w'), x, 26);
    if (mood === 'ok') { dot('k', x + 9, 34, 6, 7); dot('w', x + 10, 35, 2, 2); }
    if (mood === 'shock') dot('k', x + 10 + (f === 1), 36, 2, 2);
    if (mood === 'sick') for (let a = 0; a < 26; a++) { const r = a * .33, w = a * .55 + f * 2.1 + i; dot('k', Math.round(x + 10 + r * Math.cos(w)), Math.round(37 + r * Math.sin(w)), 2, 2); }
  }
  // the mouth is the oven
  if (mood === 'ok') { dot('k', 28, 51, 36, 4); dot('k', 31, 55, 30, 5); dot('k', 35, 60, 22, 3); dot('Y', 30, 52, 32, 3); dot(f % 2 ? 'y' : 'Y', 33, 55, 26, 4); dot('r', 37, 59, 18, 3); }
  if (mood === 'shock') { dot('k', 34, 50, 24, 17); dot('R', 36, 52, 20, 13); dot('r', 39, 60, 14, 5); }
  if (mood === 'sick') { for (let x = 24; x < 68; x++) { const y = 54 + Math.round(2.4 * Math.sin(x * .62 + f * 2)); dot('k', x, y, 1, 4); } dot('k', 48, 57, 13, 13); dot('p', 49, 57, 11, 12); dot('P', 54, 57, 1, 9); }
});
for (const mood of ['ok', 'shock', 'sick']) SPRITES['c-machine-' + mood] = [0, 1, 2].map(f => machine(mood, f));
SPRITES['c-smoke'] = [0, 1, 2].map(f => puffs(26, 40, [[13, 34, 5], [11 + f, 27 - f, 6], [15 - f, 19 - f, 7], [11 + f, 11 - f, 6], [17, 6 + f, 4]], '3', '5', '4', 'i'));

// For the puzzle: every thing in every colour, plain while no colour is chosen. The pots, and the big button that starts the machine
const TONES = {red:['r', 'R'], blue:['b', 'B'], yellow:['y', 'Y'], plain:['5', '4']};
const repaint = (name, swap) => SPRITES[name].map(r => r.replace(/./g, c => swap[c] || c));
for (const [name, [c, dark]] of Object.entries(TONES)) {
  SPRITES['c-milk-' + name] = draw(16, 30, dot => { put2(dot, repaint('c-milk', {b:c, B:dark, c:'w'}), 0, 0); dot(c, 1, 13, 14, 13); dot(dark, 13, 13, 2, 13); dot('w', 7, 16, 2, 6); dot('w', 6, 18, 4, 3); }); SPRITES['c-egg-' + name] = repaint('c-egg', {s:c, d:dark}); SPRITES['c-cup-' + name] = repaint('c-cup', {r:c, R:dark, a:'w', A:'i'});
}
const pot = (c, dark) => draw(20, 20, dot => { dot('k', 0, 2, 20, 6); dot('k', 1, 8, 18, 10); dot('k', 3, 18, 14, 2); dot(c, 1, 3, 18, 4); dot('w', 3, 4, 5); dot('i', 2, 8, 16, 9); dot('I', 13, 8, 5, 9); dot('I', 4, 17, 12); for (const [x, h] of [[4, 6], [9, 8], [14, 4]]) { dot(c, x, 7, 3, h); dot(dark, x + 2, 7, 1, h); } });
for (const name of ['red', 'blue', 'yellow']) SPRITES['c-pot-' + name] = pot(...TONES[name]);
SPRITES['c-start-button'] = draw(26, 24, dot => { dot('k', 0, 14, 26, 10); dot('4', 1, 15, 24, 8); dot('5', 1, 15, 24, 2); dot('k', 3, 3, 20, 14); dot('k', 5, 1, 16, 2); dot('r', 4, 4, 18, 11); dot('r', 6, 2, 14, 2); dot('R', 4, 12, 18, 3); dot('w', 7, 4, 6, 2); });
// Only for the how-to-play: nothing of the rounds is in it
const hat = (c, dark) => draw(28, 18, dot => { dot('k', 6, 0, 16, 14); dot(c, 7, 1, 14, 12); dot(dark, 17, 3, 4, 10); dot('w', 9, 3, 2, 4); dot('k', 6, 9, 16, 3); dot('k', 0, 12, 28, 6); dot(c, 1, 13, 26, 4); dot(dark, 1, 16, 26); });
SPRITES['c-how-hat'] = hat(...TONES.plain); SPRITES['c-how-hat-green'] = hat('l', 'G'); SPRITES['c-how-pot'] = pot('l', 'G');

// ---------- the rules of the puzzle ----------
// things and colours are two rules, each one is repeated from the first place to the last. long: how many places, holes: the empty ones. tools/pattern-c-test.cjs proves every round.
const COLOURS = ['red', 'blue', 'yellow'];
const ROUNDS = [
  {tell:'c-next', things:['milk', 'egg'], colours:['blue'], long:8, holes:[6, 7]},
  {tell:'c-look', things:['egg', 'egg', 'cup'], colours:['yellow', 'yellow', 'red'], long:9, holes:[4, 5]},
  {tell:'c-colour', things:['milk', 'cup', 'egg'], colours:['red', 'blue'], long:9, holes:[3, 4, 8]}];
const rowOf = R => Array.from({length:R.long}, (_, i) => ({thing:R.things[i % R.things.length], colour:R.colours[i % R.colours.length]}));
const same = (a, b) => !!a && a.thing === b.thing && a.colour === b.colour;
// laid: {place: {thing, colour}}, what they have put into the holes. The first place that breaks the row, or -1
const firstWrong = (R, laid) => rowOf(R).findIndex((p, i) => R.holes.includes(i) && !same(laid[i], p));
// What the robot shows: {thing}, {colour}, {place} or {start:true}. chosen: what the two children have in hand
function nextMove(R, laid, chosen) {
  const place = firstWrong(R, laid); if (place < 0) return {start:true};
  const want = rowOf(R)[place];
  return chosen.thing !== want.thing ? {thing:want.thing} : chosen.colour !== want.colour ? {colour:want.colour} : {place};
}

// ---------- the puzzle on the screen ----------
const GAP = 30, UP = -14;   // from place to place, and how far back the machine stands
const LETTER = {KeyM:'milk', KeyE:'egg', KeyC:'cup'};
const look = p => px(`c-${p.thing}-${p.colour || 'plain'}`);
// keys: the child who chooses the thing and holds the long key. The other one chooses the colour and the place and presses the button: both together start the machine.
const repair = (kit, R, keys, n) => new Promise(done => {
  const {area, on, wait, said, tell, cx, floor, put, go, face, fly, sparks} = kit;
  const mine = [], add = (...a) => { const e = put(...a); mine.push(e); return e; };
  const button = (x, y, cls, html, act) => { const b = div('thing ' + cls, html, 'button'); b.style.cssText = `--x:${cx + x};--y:${floor + y}`; b.onpointerdown = act; area.append(b); mine.push(b); return b; };   // not onclick: the long key of the other child would press it again
  let laid = {}, chosen = {}, tries = 0, busy = true, held = false;
  const row = rowOf(R).map((p, i) => {
    const x = Math.round((i - (R.long - 1) / 2) * GAP), hole = R.holes.includes(i), at = hole ? [x - 14, BED - 32] : [x, BED];
    return {at, hole, el:hole ? button(...at, 'c-hole', '', () => lay(i)) : add(...at, look(p), 'c-roll', 5)};
  });
  const slide = (from, to) => { yard.fast = 100; yard.rolls = true; sfx('c-belt'); return Promise.all(row.map(async ({el, at:[x, y]}) => { await go(el, x + from, y); await go(el, x + to, y, 1300); })).then(() => { yard.rolls = false; }); };
  const writer = add(-146, -124, '', '', 6), other = add(102, -124, '', '', 6), robot = add(-88, -84, '', '', 6), plate = add(MX - 17, -114, '', 'c-plate', 3);
  add(91, -118, px('mouse'), '', 6);
  const pad = add(-145, -82, Object.keys(LETTER).map((code, i) => `<kbd data-code="${code}" style="left:calc(${i * 18}*var(--p));top:0">${code[3]}</kbd>`).join('') + '<kbd data-code="Space" style="left:0;top:calc(19*var(--p))">Space</kbd>', 'keypad', 7), key = code => pad.querySelector(`[data-code="${code}"]`);
  const pots = COLOURS.map((c, i) => button(44, -122 + i * 27, 'c-pot', px('c-pot-' + c), () => { if (busy) return; chosen.colour = c; sfx('c-paint'); say(c); draw(); }));
  const starter = button(72, -91, 'c-start', px('c-start-button'), () => {
    if (busy) return; const empty = row.filter((p, i) => p.hole && !laid[i]);
    if (!empty.length && held) return run();
    sfx('soft'); (empty.length ? empty.map(p => p.el) : [key('Space')]).forEach(hop);
  });
  const watch = (a, b = a) => { writer.innerHTML = heroPx(keys, lookOf(keys), a); other.innerHTML = heroPx(1 - keys, lookOf(1 - keys), b); };
  const hop = el => { el.classList.remove('c-hop'); void el.offsetWidth; el.classList.add('c-hop'); };
  const mood = m => { feel(m); yard.machine.classList.remove('c-shaky'); };   // they must think now, so it stands still
  function draw() {
    row.forEach(({el, hole}, i) => { if (hole) { el.innerHTML = laid[i] ? look(laid[i]) : '<b>?</b>'; el.classList.toggle('full', !!laid[i]); } });
    plate.innerHTML = chosen.thing ? look(chosen) : chosen.colour ? px('c-pot-' + chosen.colour) : '';
    const helps = tries >= 3, hint = helps && !busy ? nextMove(R, laid, chosen) : {}, full = R.holes.every(i => laid[i]);
    for (const [code, thing] of Object.entries(LETTER)) key(code).classList.toggle('ask', hint.thing === thing);
    pots.forEach((b, i) => { b.classList.toggle('on', chosen.colour === COLOURS[i]); b.classList.toggle('ask', hint.colour === COLOURS[i]); });
    row.forEach(({el}, i) => el.classList.toggle('ask', hint.place === i));
    key('Space').classList.toggle('ask', !!hint.start && !held); starter.classList.toggle('ask', !!hint.start); starter.classList.toggle('on', full && held);
    [pad, starter, ...pots].forEach(e => e.classList.toggle('c-off', busy));   // pale while nothing counts
    robot.innerHTML = helps ? px('robot') : ''; calm(helps);
  }
  // With both in hand the piece goes in. Otherwise a click takes a piece out, or shows which hand is still empty
  function lay(i) {
    if (busy) return; const {el, at} = row[i];
    if (chosen.thing && chosen.colour) {
      sfx(STANDS[chosen.thing]); laid[i] = chosen; chosen = {}; el.classList.remove('c-bad'); sparks(at[0] + 14, at[1] + 16); draw(); hop(el);
      if (R.holes.every(k => laid[k])) tell('c-how3');
    } else if (laid[i]) { delete laid[i]; sfx('pick'); draw(); }
    else { sfx('soft'); if (!chosen.thing) hop(pad); if (!chosen.colour) pots.forEach(hop); }
  }
  // The machine goes along the row, from the first place to the last, and stops where it breaks
  async function run() {
    busy = true; chosen = {}; draw(); mood('ok'); yard.works = true; sfx('c-lever'); await wait(300);
    const bad = firstWrong(R, laid);
    for (const [i, {el}] of row.entries()) { el.classList.add('c-now'); sfx('c-tick'); await wait(i === bad ? 500 : 190); if (i === bad) return crash(i); el.classList.remove('c-now'); }
    sfx('c-ding'); await wait(500); sfx('win'); watch('cheer'); face('shock'); say('zawbaa-scared'); sparks(MX, UP - 30, 14); await slide(0, 320);
    if (n === ROUNDS.length - 1) { tell('c-works'); await Promise.all([said(), wait(1200)]); }
    yard.works = false; mine.forEach(e => e.remove()); await go(yard.machine, MX, 6, 200); done();
  }
  // One thing flies out of the machine to x, y. It lands in the time of the others
  const fling = async (what, from, x, y) => { const el = piece(kit, what, from, UP - 60, 9); mine.push(el); await go(el, (from + x) / 2, -108, 260); await go(el, x, y, 260); return el; };
  async function crash(i) {
    tries++; const {el} = row[i], onto = tries % 2 ? 122 : -132, all = []; el.classList.replace('c-now', 'c-bad');
    yard.works = false; mood('shock'); yard.machine.classList.add('c-shaky'); sfx('bonk'); sfx('c-rattle'); await wait(450);
    const land = async (x, y, act) => { const e = await fling('egg', FUNNEL.egg, x, y); e.innerHTML = px('c-splat'); all.push(e); sfx('c-splat'); act?.(); };
    // the bottle shoots up and sprays
    const spray = async () => { const e = await fling('milk', FUNNEL.milk, -40, -92); e.classList.add('over'); all.push(e); sfx('c-spray'); for (let k = 0; k < 26; k++) { const d = add(-42, -96, '', 'c-drop', 9); d.style.setProperty('--a', k * 47 % 360 + 'deg'); d.style.animationDelay = k * 25 + 'ms'; } };
    sfx('fall'); land(onto, -94, () => tries % 2 ? watch('idle', 'shock') : watch('shock', 'idle')); spray(); await wait(200);
    await land(118, -36, () => { face('shock'); say('zawbaa-angry'); }); await wait(900);
    if (tell('c-wrong')) await said(); await wait(1100);
    all.forEach(e => e.remove()); mine.filter(e => e.classList.contains('c-drop')).forEach(e => e.remove());
    if (tries === 3) sfx('gem');   // the robot comes
    delete laid[i]; mood('sick'); sfx('c-steam'); face('grumpy'); watch('idle'); busy = false; draw();   // the red frame stays until something new is in it
  }
  on('keydown', ev => {
    if (!pad.isConnected || ev.ctrlKey || ev.altKey || ev.metaKey || !(ev.code in LETTER) && ev.code !== 'Space') return;
    ev.preventDefault(); if (ev.repeat) return;
    key(ev.code).classList.add('hit'); if (ev.code === 'Space') { held = true; sfx('click'); return draw(); }
    if (!busy) { chosen.thing = LETTER[ev.code]; sfx('pick'); say(chosen.thing); draw(); }
  });
  const up = code => { if (!pad.isConnected) return; if (!code || code === 'Space') held = false; pad.querySelectorAll('.hit').forEach(k => (!code || k.dataset.code === code) && k.classList.remove('hit')); draw(); };
  on('keyup', ev => up(ev.code)); on('blur', () => up());
  yard.junk.forEach(e => e.remove()); yard.junk = [];
  if (n) sfx('c-rattle'); sfx('c-steam'); mood('sick'); go(yard.machine, MX, UP, 300); fly(118, -24, 500); face('grumpy'); watch('idle'); draw();
  slide(-320, 0).then(() => { busy = false; draw(); });
  [0, 1, 2, 3].forEach(i => wait(200 + i * 220).then(() => sfx('step')));   // the children go to their places
});

// How to play: one hat, one colour, one place, and no row
const HOWTO = [
  {line:'c-how1', keys:['KeyH'], async run(s) {
    s.put(58, 20, '', 'c-plate'); await s.wait(900); s.light('KeyH', true); s.put(61, 27, px('c-how-hat'), '', 3); s.sparks(75, 36); await s.wait(900); s.light('KeyH', false);
  }},
  {line:'c-how2', mouse:true, async run(s) {
    const plate = s.put(12, 4, '', 'c-plate'), it = s.put(15, 11, px('c-how-hat'), '', 3), pot = s.put(110, 8, px('c-how-pot'), 'c-pot'), hole = s.put(61, 40, '<b>?</b>', 'c-hole');
    await s.point(84, 64); await s.wait(500); await s.point(122, 20, 800); await s.press('Mouse'); pot.classList.add('on'); it.innerHTML = px('c-how-hat-green'); await s.wait(500);
    await s.point(78, 58, 800); await s.press('Mouse'); hole.innerHTML = ''; await s.go(it, 61, 52, 400); s.sparks(75, 56);
  }},
  {line:'c-how3', keys:['Space'], mouse:true, async run(s) {
    const m = s.put(48, 72, px('c-machine-sick'), 'actor'), b = s.put(110, 26, px('c-start-button'), 'c-start'); await s.point(100, 66); await s.wait(600); s.light('Space', true); await s.wait(500); await s.point(124, 40, 800); b.classList.add('on'); await s.press('Mouse', 350);
    m.innerHTML = px('c-machine-ok', 'burn'); s.sparks(48, 40, 12); await s.wait(700); s.light('Space', false);
  }}];

// ---------- the scene ----------
const KINDS = ['milk', 'egg', 'cup'], STEP = 24, MANY = 18, BED = 7;   // the row: how far apart, how many (a multiple of 3), and where they stand
const MX = -7, FUNNEL = {milk:MX - 28, egg:MX, cup:MX + 28};
const TAG = {milk:MX - 32, egg:MX, cup:MX + 29};   // the words are the name plates of the funnels, under his bubble
// Where his burp throws things: [what, x, y, upside down]. Two land on the heads.
const MESS = [['cup', -72, -31, 1], ['milk', 60, -31, 1], ['egg', -48, BED], ['egg', -24, BED], ['milk', 24, BED, 1], ['cup', 96, BED, 1], ['cup', -120, BED]];
let yard;   // what stands on the stage: {machine, belt, row: [{el, x}], stock, tags, rolls, off}
const tag = ({put}, w) => put(TAG[w], -47, `<b class="tag box">${w}</b>`, 'word-tag', 7);
const piece = ({put}, kind, x, y, z = 5, cls = 'actor') => put(x, y, px('c-small-' + kind), cls, z);
const fill = (kit, w) => yard.stock[w] = piece(kit, w, FUNNEL[w], -56, 1);
const feel = mood => { yard.mood = mood; yard.machine.innerHTML = px('c-machine-' + mood, 'burn'); yard.machine.classList.toggle('c-shaky', mood === 'sick'); };
function base(kit) {
  yard = {machine:kit.put(MX, 6, '', 'actor', 2), belt:kit.put(0, 16, px('c-belt'), 'c-roll', 4), row:[], stock:{}, tags:[], junk:[], off:0};
}
// The row in order: milk, egg, cup, again and again. set() has the loop that rolls it.
function roll(kit) {
  yard.row = Array.from({length:MANY}, (_, i) => ({el:piece(kit, KINDS[i % 3], 0, BED, 5, 'c-roll'), at:i * STEP}));
  feel('ok'); yard.rolls = true; place(kit);
}
const place = ({go}) => {
  for (const p of yard.row) go(p.el, p.x = (p.at + Math.floor(yard.off)) % (MANY * STEP) - MANY * STEP / 2, BED);
  yard.belt.firstChild.style.setProperty('--f', Math.floor(yard.off) % 8);
};
// After him: an egg on its forehead, smoke, and a row that makes no sense any more
function broken(kit) {
  feel('sick');
  yard.junk = [kit.put(MX + 14, -36, px('c-splat'), 'actor', 3), kit.put(MX - 34, -62, px('c-smoke', 'burn'), 'actor c-smoke', 1), kit.put(MX + 36, -62, px('c-smoke', 'burn'), 'actor c-smoke', 1)];
}
const mess = (kit, from) => MESS.map(([w, x, y, over]) => { const el = piece(kit, w, ...(from || [x, y])); if (over) el.classList.add('over'); return el; });
let now;   // the kit of this scene, for acts

// ---------- the sounds that belong to something ----------
const CALLS = {milk:'c-milk', egg:'c-egg', cup:'c-cup'}, STANDS = {milk:'put', egg:'put', cup:'c-cup'}, FALLS = {milk:'put', egg:'c-splat', cup:'c-cup'};   // with its word, put down, fallen down
// The milk is poured when the Arabic of "milk" is over, or a sentence with it: never over a word, and the game waits for it.
// Not after the English word alone: there they must find out themselves what it means. When they have found it, or in the puzzle, it answers too.
const plainSay = say;
say = key => {
  plainSay(key); if (game !== 'farm' || level !== 'c') return;
  const [, a, b] = /^(?:(\w+)-ar|I (?:see an?|have an?|like) (\w+))$/.exec(key) || [], puzzle = now?.area.classList.contains('sliding'), thing = CALLS[a || b || puzzle && key], v = voice;
  if (thing && v) v.over = v.over.then(() => { if (voice !== v || !v.ended) return; sfx(thing); return new Promise(r => setTimeout(r, 1000)); });
};
// While the machine works it goes chug, puff, chug, puff, exactly on the beats of the tune that plays. tune.at is where the next bar begins, see tick() in music.js.
let beat = 0;   // the last one that is planned, in the time of the mixer
function hum() {
  if (!tune || !clips['c-chug'] || !save.sound || ears || stopped || document.hidden || yard.mood !== 'ok' || !(yard.rolls || yard.works) || !yard.machine.isConnected) return;
  const long = 60 / TUNES[tune.name].speed / (slower ? .85 : 1), left = Math.floor((tune.at - ac.currentTime) / long), at = tune.at - left * long;
  if (at - ac.currentTime > .12 || at - beat < long / 2 && at >= beat - long) return;
  beat = at; const name = left % 2 ? 'c-puff' : 'c-chug'; play1(name, clips[name][0], 1, 1, at - ac.currentTime);
}

farmScene('c', {
  name:'اَلْفَطُورُ', art:['c-tray-bad', 'c-tray'], words:['milk', 'egg', 'cup'],
  THINGS:{cup:'☕'}, SHOWN:{milk:'c-milk', egg:'c-egg', cup:'c-cup'},   // milk, egg and "I like milk" are in the game already
  ARABIC:{cup:'كُوب', 'I have an egg':'عِنْدِي بَيْضَةٌ', 'I have a cup':'عِنْدِي كُوبٌ', 'I see a cup':'أَرَى كُوبًا'},
  // From c-how1 on: for the puzzle, continue the pattern
  LINES:{'c-start':'تَعَطَّلَتْ آلَةُ الْفَطُورِ! هَيَّا نُصْلِحُهَا!', 'c-done':'اَلْفَطُورُ جَاهِزٌ!', 'c-yummy':'مَا أَلَذَّ هٰذَا الْفَطُورَ!',
    'c-how1':'اِخْتَارُوا الشَّيْءَ بِحَرْفِهِ الْأَوَّلِ.', 'c-how2':'اُنْقُرُوا عَلَى اللَّوْنِ، ثُمَّ عَلَى الْمَكَانِ الْفَارِغِ.', 'c-how3':'شَغِّلُوا الْآلَةَ مَعًا!',
    'c-next':'مَاذَا يَأْتِي بَعْدَ ذٰلِكَ؟', 'c-look':'اُنْظُرُوا إِلَى الصَّفِّ مِنَ الْبِدَايَةِ.', 'c-colour':'اِنْتَبِهُوا إِلَى الْأَلْوَانِ أَيْضًا!',
    'c-wrong':'اَلْخَطَأُ هُنَا! حَاوِلُوا مَرَّةً أُخْرَى.', 'c-works':'اَلْآلَةُ تَعْمَلُ مِنْ جَدِيدٍ!'},
  BUBBLES:{'c-boast':'كُلُّ الْفَطُورِ لِي!'},
  // The game itself ends the scene with the first one. The others come before, in end(): they differ by more than one word, so one chain can't hold them.
  SAY:['I like milk', 'I have an egg', 'I have a cup', 'I see a cup'],
  acts:{like: async (thing, noun) => {   // they drink it, and love it
    const jugs = [thing(noun, -64, -35, 1), thing(noun, 66, -35, 1)], xs = [-64, 66]; sfx('pick'); await now.wait(500);
    await Promise.all(jugs.map((j, i) => now.go(j, xs[i], -12, 300))); for (const j of jugs) j.classList.add('c-drink');
    for (let i = 0; i < 3; i++) { sfx('c-gulp'); await now.wait(320); }
    jugs.forEach((j, i) => { j.classList.remove('c-drink'); now.go(j, xs[i] + 26 * (i ? 1 : -1), 0, 200); }); sfx('put'); now.heroes('laugh'); sfx('gem');
    const hearts = [-72, -56, 58, 74].map(x => now.put(x, -36, px('c-heart'), 'actor', 7)); hearts.forEach((h, i) => now.go(h, [-76, -54, 56, 78][i], -50 - i % 2 * 8, 900));
    return [...jugs, ...hearts];
  }},
  fx:true,
  set(kit) {
    background('c-morning'); kit.loop(hum);
    kit.on('click', ev => { const w = ev.target.closest('.choose .yes')?.dataset.w; if (CALLS[w] && !talking()) sfx(CALLS[w]); }, kit.area);
    now = kit; base(kit); roll(kit); for (const w of KINDS) fill(kit, w); yard.tags = KINDS.map(w => tag(kit, w));
    kit.loop(dt => { if (yard.rolls && !still.matches) { yard.off += dt * (yard.fast || 16); place(kit); } });
  },

  // He swallows the three words, flies along the row and sucks it up, and burps. That is too much for the machine.
  async spoil(kit) {
    const {put, go, face, fly, sparks, wait, storm, heroes} = kit;
    heroes('shock');
    for (const [i, w] of KINDS.entries()) { go(yard.tags[i], 68, -62, 400); await wait(400); yard.tags[i].remove(); yard.stock[w].remove(); face('suck', i + 1); sfx('c-gulp'); await wait(150); }
    yard.rolls = false; feel('shock'); sfx('c-stop'); sfx('whirl'); storm().style.zIndex = 7;
    for (const [i, x] of [104, 62, 20, -22, -64, -106].entries()) {
      await fly(x, -14, 260); face('suck', i > 2 ? 5 : 4); sfx(i % 2 ? 'c-gulp' : 'c-slurp');
      const near = yard.row.filter(p => p.x > x - 22 && p.x <= x + (i ? 22 : 80));
      await Promise.all(near.map(async (p, k) => { await wait(k * 70); await go(p.el, x, -32, 180); p.el.remove(); }));
    }
    for (const p of yard.row) p.el.remove(); yard.row = [];
    face('dizzy', 5); sfx('fall'); await fly(MX, -16, 700); await wait(700);
    face('shock', 5); sfx('c-burp');
    const burp = put(MX, -6, px('c-burp', 'burn'), 'actor', 8); heroes('tears'); sparks(MX, -20, 14); yard.machine.classList.add('c-shaky');
    const all = mess(kit, [MX, -20]);
    await Promise.all(all.map((el, i) => go(el, MX + (MESS[i][1] - MX) * .6, -74 - i % 3 * 8, 300)));
    sfx('fall'); await Promise.all([go(burp, MX, -50, 600), ...all.map((el, i) => go(el, MESS[i][1], MESS[i][2], 350).then(() => sfx(FALLS[MESS[i][0]])))]);
    burp.remove(); face('boast', 3); fly(68, -44, 500); sfx('c-rattle'); sfx('c-steam'); broken(kit); sparks(MX, -40, 12); heroes('shock'); yard.junk.push(...all);
    await wait(700); storm().style.zIndex = 5; await wait(900);
    sfx('put'); for (const el of all.slice(0, 2)) el.remove();   // off their heads
  },

  how:HOWTO, rounds:ROUNDS, round:repair,

  // The children say what they have, then the words fly back out of him into their funnels, and the row rolls again
  async end(kit) {
    const {area, go, face, wait, sparks, storm, heroes, crew, first, tell} = kit;
    yard.rolls = false;
    await sentence(kit, kit, this.SAY.slice(1, 2), first, tell, this.acts);
    await sentence(kit, kit, this.SAY.slice(2), 1 - first, tell, this.acts);
    area.append(storm()); crew('', first); base(kit); feel('ok');   // sentence() has cleared the stage. The machine is repaired, but it has no words yet
    face('dizzy', 3); await wait(700);
    for (const [i, w] of KINDS.entries()) { const t = tag(kit, w); go(t, 112, -50); face('cry', 2 - i); sfx('c-hic'); await wait(30); await go(t, TAG[w], -47, 450); fill(kit, w); sparks(FUNNEL[w], -66, 6); sfx(CALLS[w]); await wait(600); }
    yard.fast = 0; roll(kit); sfx('c-lever'); sfx('c-belt'); await wait(400); sfx('c-ding'); sfx('gift'); sparks(MX, -40, 14);
    heroes('cheer'); say('c-yummy'); await Promise.all([kit.said(), wait(2500)]);
  }
});
})();

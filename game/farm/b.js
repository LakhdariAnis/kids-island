// Scene B of the farm. How a scene is made: the top of a.js
(() => {
// ---------- pictures ----------
// A sheep that looks to the left. air: how much air is in its wool, 0 to 2 (a balloon). mood: calm, eat, shock or cry
const WOOL = [[7, 12, 6], [11, 6, 6], [19, 5, 6], [27, 7, 6], [29, 13, 6], [21, 16, 6], [12, 16, 6], [18, 11, 8]];
const sheep = (mood, f = 0, air = 0) => {
  const big = 1 + air * .25, tall = 1 + air * .5, w = Math.round(36 * big), h = Math.round(23 * tall), W = w + 8, H = h + 9, hy = Math.round(h * .3) + (mood === 'eat' ? f % 2 + 5 : 0);
  return draw(W, H, dot => {
    // the legs: under it, or stretched out when it is a balloon
    for (const [i, x] of [.25, .4, .62, .77].entries()) { const lean = air ? Math.round((x - .5) * 14) + (f + i) % 2 : 0, X = 6 + Math.round(x * w) + lean, long = air ? 13 : 14; dot('k', X, H - long, 4, long); dot('3', X + 1, H - long, 2, long - 1); }
    put2(dot, puffs(w, h, [...WOOL.map(([x, y, r]) => [x * big, y * tall, r * (big + tall) / 2 - air]), ...(air ? [[w / 2, h / 2, h / 2 - .5]] : [])], 'k', 'w', 'e', 'w'), 7, 0);
    if (air) { dot('e', 7 + Math.round(w * .55), Math.round(h * .16), 8, 2); dot('c', 7 + Math.round(w * .2), h - 7, Math.round(w * .5), 1); dot('k', W - 3, Math.round(h * .5), 3, 5); dot('p', W - 3, Math.round(h * .5) + 1, 2, 3); }   // it shines, and has a knot like a balloon
    for (const x of [0, 12]) { dot('k', x, hy + 4, 5, 4); dot('4', x + 1, hy + 5, 3, 2); }   // ears
    put2(dot, puffs(13, 16, [[6, 5.5, 6], [6, 9.5, 5.5]], 'k', '3', '2', '3'), 2, hy);
    put2(dot, puffs(13, 7, [[3, 4, 3], [6.5, 3, 3.2], [10, 4, 3]], 'k', 'w', 'e', 'w'), 2, hy - 2);
    if (mood === 'calm') for (const x of [4, 9]) { dot('w', x, hy + 6, 3, 3); dot('k', x, hy + 7, 2, 2); }
    if (mood === 'eat') { for (const x of [4, 9]) { dot('w', x, hy + 7, 3, 1); dot('w', x + 1, hy + 6); } for (const x of [2, 5, 9, 12]) dot(x % 2 ? 'l' : 'G', x, hy + 12, 2, 2 + (x + f) % 2); }
    if (mood === 'shock' || mood === 'cry') {
      for (const x of [1, 8]) { dot('k', x, hy + 3, 8, 7); dot('w', x + 1, hy + 4, 6, 5); dot('k', x + 3 + (f === 1), hy + 6, 2, 2); }
      dot('k', 4, hy + 10, 10, 6); dot('r', 5, hy + 11, 8, 4); dot('p', 6, hy + 13, 6, 2);
      if (mood === 'cry') for (const x of [1, 12]) put2(dot, river(H - hy - 9, f, 4), x, hy + 9);
    }
  });
};
for (const mood of ['eat', 'shock', 'cry']) for (const air of [0, 1, 2]) SPRITES[`b-sheep-${mood}${air || ''}`] = [0, 1, 2].map(f => sheep(mood, f, air));
SPRITES['b-sheep'] = sheep('calm'); SPRITES['b-sheep-right'] = mirror(SPRITES['b-sheep']);
// The gate of a farm: two posts, and a wing of wood. Open: the wing stands to the back
const post = (dot, x) => { dot('k', x, 0, 8, 36); dot('t', x + 1, 1, 6, 34); dot('N', x + 5, 3, 2, 32); dot('a', x + 1, 1, 6, 2); };
const gate = open => draw(50, 36, dot => {
  if (open) for (const [i, y] of [6, 15, 24].entries()) for (let x = 8; x < 20; x++) { const up = Math.round((x - 8) * .5) * (i ? i === 1 ? .2 : -.3 : 1); dot('k', x, y - Math.round(up) - 1 + 2, 1, 7); dot(x > 17 ? 'N' : 't', x, y - Math.round(up) + 2, 1, 5); }
  else {
    for (const y of [6, 15, 24]) { dot('k', 7, y, 36, 7); dot('t', 8, y + 1, 34, 5); dot('N', 8, y + 5, 34, 1); }
    for (let x = 9; x < 41; x++) { const y = 29 - Math.round((x - 9) * .68); dot('k', x, y - 3, 1, 7); dot('a', x, y - 2, 1, 4); }
    dot('k', 36, 14, 9, 8); dot('y', 37, 15, 7, 6); dot('k', 39, 17, 3, 2);
  }
  post(dot, 0); post(dot, 42);
  if (open) for (const y of [8, 26]) { dot('k', 5, y, 5, 4); dot('4', 6, y + 1, 3, 2); }
});
SPRITES['b-gate'] = gate(false); SPRITES['b-gate-open'] = gate(true);
SPRITES['b-grass'] = draw(34, 24, dot => {
  const blades = [[5, 9, -4], [9, 15, -3], [13, 20, -2], [17, 23, 1], [21, 19, 3], [25, 15, 3], [28, 9, 4], [11, 9, 2], [22, 10, -2]];
  for (const ink of [1, 0]) for (const [i, [x, h, lean]] of blades.entries()) for (let k = 0; k < h; k++) {
    const t = k / h, X = Math.round(x + lean * t * t * 1.6), n = t > .75 ? 1 : t > .4 ? 2 : 3;
    ink ? dot('k', X - 1, 23 - k - 1, n + 2, 3) : (dot(i % 2 ? 'g' : 'G', X, 23 - k, n), n > 1 && dot('l', X, 23 - k));
  }
});
// Hedges seen a little from above. walls: [x, y, width, height] of their tops, under each one its dark side
const hedges = (w, h, walls, side = 7) => {
  const top = (x, y) => walls.some(([a, b, c, d]) => x >= a && x < a + c && y - (x >> 2) % 2 >= b && y - (x >> 2) % 2 < b + d);
  const under = (x, y) => { for (let k = 1; k <= side; k++) if (top(x, y - k)) return true; return false; }, any = (x, y) => x >= 0 && x < w && y < h && (top(x, y) || under(x, y));
  return draw(w, h, dot => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (any(x, y)) {
    const speck = (x * 7 + y * 13) % 17, t = top(x, y);
    dot(!any(x - 1, y) || !any(x + 1, y) || !any(x, y - 1) || !any(x, y + 1) ? 'k' : t ? !top(x, y - 2) || speck < 2 ? 'l' : speck === 9 ? 'g' : 'G' : speck < 2 ? 'G' : 'g', x, y);
  } });
};
SPRITES['b-maze'] = hedges(276, 50, [[0, 1, 74, 9], [96, 1, 84, 9], [202, 1, 74, 9], [0, 1, 9, 40], [267, 1, 9, 40], [65, 1, 9, 22], [96, 1, 9, 30], [171, 1, 9, 22], [202, 1, 9, 30], [74, 32, 31, 9], [171, 32, 40, 9]]);
SPRITES['b-front'] = hedges(276, 18, [[0, 1, 62, 9], [90, 1, 58, 9], [172, 1, 40, 9], [236, 1, 40, 9]]);
// In the puzzle everything is drawn at half the size. The same sheep, small and round like a ball. It looks to the left
const ball = (mood, f, bell) => draw(38, 34, dot => {
  for (const [i, x] of [13, 18, 26, 31].entries()) { dot('k', x, 24, 4, 9 - (mood === 'calm' && (f + i) % 2)); dot('3', x + 1, 24, 2, 7 - (mood === 'calm' && (f + i) % 2)); }
  put2(dot, puffs(30, 28, [[14, 13.5, 12], [5, 9, 4.5], [23, 8, 5], [25, 16, 4.5], [20, 22, 5], [9, 22, 5], [14, 4.5, 4.5]], 'k', 'w', 'e', 'w'), 8, 0);
  put2(dot, puffs(17, 18, [[8, 7, 7], [8, 10, 7]], 'k', '3', '2', '3'), 0, 7); put2(dot, puffs(13, 7, [[3, 4, 3], [6.5, 3, 3.2], [10, 4, 3]], 'k', 'w', 'e', 'w'), 2, 5);
  if (mood === 'calm') for (const x of [3, 9]) { dot('w', x, 13, 4, 5); dot('k', x, 14, 2, 3); }
  else {
    for (const x of [1, 8]) { dot('k', x, 11, 8, 8); dot('w', x + 1, 12, 6, 6); dot('k', x + 3 + (f === 1), 14, 2, 2); }
    dot('k', 4, 19, 9, 5); dot('r', 5, 20, 7, 3); if (mood === 'cry') for (const x of [1, 12]) put2(dot, river(12, f, 4), x, 19);
  }
  if (bell) { dot('r', 6, 24, 12, 2); dot('k', 9, 25, 8, 8); dot('y', 10, 26, 6, 5); dot('w', 11, 26, 2, 2); dot('k', 12, 30, 2, 2); }
});
for (const mood of ['calm', 'shock', 'cry']) for (const bell of ['', '-bell']) { const all = [0, 1, 2].map(f => ball(mood, f, bell)); SPRITES[`b-ball-${mood}-left${bell}`] = all; SPRITES[`b-ball-${mood}-right${bell}`] = all.map(mirror); }
// The gates of the maze, also at half the size. A pair has one colour and one sign: a disc, a triangle, a square. across: the hero goes through it up or down.
// Shut: a wall of boards with the sign on it. Open: only the two posts, and the sign lies on the ground.
const PAIRS = [['r', 'R', (x, y) => Math.hypot(x - 4, y - 4) < 4.6], ['b', 'B', (x, y) => Math.abs(x - 4) <= y / 2 + .5], ['y', 'Y', () => true]];
for (const [pair, [c, dark, is]] of PAIRS.entries()) for (const across of [0, 1]) for (const open of [0, 1]) SPRITES[`b-bar${pair}${across ? 'across' : ''}${open ? '-open' : ''}`] = draw(across ? 52 : 20, across ? 26 : 58, dot => {
  const w = across ? 52 : 20, h = across ? 26 : 58, stake = (x, y, long) => { dot('k', x, y, 10, long); dot(c, x + 1, y + 1, 8, long - 2); dot(dark, x + 6, y + 4, 3, long - 5); dot('w', x + 2, y + 2, 3, 2); };
  const sign = (x, y) => { for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) if (is(i, j)) dot(c === 'y' ? 'Y' : c, x + i, y + j); };
  if (!across) stake(5, 0, 14);
  if (!open && across) for (const y of [4, 14]) { dot('k', 8, y, 36, 9); dot(c, 8, y + 1, 36, 7); dot(dark, 8, y + 6, 36, 2); }
  if (!open && !across) { dot('k', 4, 10, 12, 40); dot(c, 5, 10, 10, 40); dot(dark, 12, 10, 3, 40); for (const y of [19, 38]) dot('k', 5, y, 10, 1); }
  if (across) { stake(0, 0, 25); stake(42, 0, 25); } else stake(5, 42, 16);
  const x = w / 2 - 4, y = h / 2 - 5 + (across ? 0 : 1);
  if (!open) { dot('k', x - 4, y - 3, 17, 15); dot('w', x - 3, y - 2, 15, 13); }
  sign(x - (across ? 1 : 0), y);
});

// ---------- the sounds of the scene ----------
const baa = i => sfx(['b-ewe', 'b-ram', 'b-lamb'][i % 3]);   // every sheep has its own voice
// The sound of a thing comes when its Arabic word is over, or a sentence with it: never over a word, and the game waits for it.
// Not after the English word alone: there they must find out themselves what it means. When they have found it, it comes too.
const CALLS = {sheep:'b-ewe', grass:'b-munch', gate:'b-gate'}, plainSay = say;
say = key => {
  plainSay(key);
  const [, a, b] = /^(?:(\w+)-ar|I (?:see|open) (?:an? |the )?(\w+))$/.exec(key) || [], thing = CALLS[a || b], v = voice;
  if (thing && v && game === 'farm' && level === 'b') v.over = v.over.then(() => { if (voice !== v || !v.ended) return; sfx(thing); return new Promise(r => setTimeout(r, 1000)); });
};

// ---------- the rules of the puzzle ----------
// A map: every second sign is a place, the signs between two places are what stands there. # hedge, a space: free way, A and a: two gates of one pair, the capital one is open at the start.
// @ the hero, 1 2 the sheep behind, s a lost sheep, G the grass. When one gate of a pair opens, the other one closes. tools/maze-b-test.cjs proves every round.
const ROUNDS = [
  {tell:'b-lead', map:[
    '#############',
    '#     #   # #',
    '# ### # # # #',
    '#2 1 @A   aG#',
    '# ### # # # #',
    '#     #   # #',
    '#############']},
  {tell:'b-fetch', map:[
    '#############',
    '#          G#',
    '# # # # # # #',
    '# #   #   # #',
    '# ### # ### #',
    '#1Asb   #   #',
    '# ##### # ###',
    '#@B a   #   #',
    '#############']},
  {tell:'b-plan', map:[
    '###############',
    '#1      A     #',
    '# ####### # # #',
    '#@b   cs  #   #',
    '####### ### # #',
    '# a B     #   #',
    '# # # ### # # #',
    '# #s# #     # #',
    '# #C# # # # # #',
    '#   #     #  G#',
    '###############']}];
const WAY = [[0, -1], [1, 0], [0, 1], [-1, 0]];   // up, right, down, left
const mazeOf = R => {
  const w = R.map[0].length >> 1, h = R.map.length >> 1, sign = (c, d = [0, 0]) => R.map[(c / w | 0) * 2 + 1 + d[1]][c % w * 2 + 1 + d[0]], all = [...Array(w * h).keys()], find = s => all.filter(c => sign(c) === s);
  const gates = all.flatMap(c => [1, 2].filter(d => /[a-z]/i.test(sign(c, WAY[d]))).map(d => ({c, d, pair:sign(c, WAY[d]).toLowerCase().charCodeAt() - 97, open:sign(c, WAY[d]) < 'a'})));
  const next = (c, d) => sign(c, WAY[d]) === '#' ? null : c + WAY[d][0] + WAY[d][1] * w;
  return {w, h, gates, next, goal:find('G')[0], start:{row:['@', '1', '2'].flatMap(find), lost:find('s'), turned:[...new Set(gates.map(g => g.pair))].map(() => false)}};
};
const isOpen = (g, s) => g.open !== s.turned[g.pair];
const gateAt = (M, a, b) => M.gates.find(g => [a, b].includes(g.c) && M.next(g.c, g.d) === (g.c === a ? b : a));
const turnPair = (s, pair) => ({...s, turned:s.turned.map((t, k) => t !== (k === pair))});
// The hero takes one step and everybody behind goes one place on. Gives {s: the next state, won}, or why not: {hedge}, {sheep}: his own row is in the way, {alone}: a sheep is still lost,
// {bump: who stands before the shut gate, 0 is the hero, gate}
function walk(M, s, d) {
  const {row, lost} = s, to = M.next(row[0], d), found = lost.includes(to);
  if (to === null) return {hedge:true};
  const path = [to, ...row];
  for (let i = 0; i < (found ? 1 : row.length); i++) { const gate = gateAt(M, path[i + 1], path[i]); if (gate && !isOpen(gate, s)) return {bump:i, gate}; }
  if (row.slice(0, row.length > 2 ? -1 : 2).includes(to)) return {sheep:true};   // the place of the last one gets free, but with one sheep they would walk through each other
  if (to === M.goal && lost.length) return {alone:true};
  return {s:{...s, row:found ? path : path.slice(0, -1), lost:lost.filter(c => c !== to)}, won:to === M.goal};   // a lost sheep goes behind the hero, the others wait
}
const keyOf = s => [s.row, s.lost, s.turned].join('|');
// The shortest way out: [{d}: a step, {pair}: a gate, ...], or null when only going back helps
function wayOut(M, from) {
  const seen = new Set([keyOf(from)]), queue = [{s:from}];
  for (const at of queue) for (const move of [...WAY.map((_, d) => ({d})), ...from.turned.map((_, pair) => ({pair}))]) {
    const {s, won} = 'd' in move ? walk(M, at.s, move.d) : {s:turnPair(at.s, move.pair)}, key = s && keyOf(s);
    if (!s || seen.has(key)) continue;
    seen.add(key); const now = {s, move, at};
    if (won) { const way = []; for (let e = now; e.move; e = e.at) way.unshift(e.move); return way; }
    queue.push(now);
  }
  return null;
}

// ---------- the puzzle on the screen ----------
const CELL = 24, HEDGE = 6;   // from place to place, and how thick a hedge is, in art pixels
const wallsOf = R => R.map.flatMap((line, j) => [...line].flatMap((c, i) => c !== '#' ? [] : [[(i >> 1) * CELL + i % 2 * HEDGE, (j >> 1) * CELL + j % 2 * HEDGE, i % 2 ? CELL - HEDGE : HEDGE, j % 2 ? CELL - HEDGE : HEDGE]]));
const STEPS = [['KeyW', 'W', 18, 0], ['KeyD', 'D', 36, 19], ['KeyS', 'S', 18, 19], ['KeyA', 'A', 0, 19]];   // in the order of WAY
// keys: the child who walks with the hero and takes the last move back. The other one opens and shuts the gates.
const herd = ({area, on, wait, said, tell, P, cx, floor, put, go, face, fly, sparks}, R, keys, n) => new Promise(done => {
  const M = mazeOf(R), wide = M.w * CELL + HEDGE, bx = -wide / 2, by = Math.round((floor + 16 - M.h * CELL - HEDGE - 4) / 2) - floor;
  const mine = [], add = (...a) => { const e = put(...a); mine.push(e); return e; }, spot = c => [bx + c % M.w * CELL + 15, by + (c / M.w | 0) * CELL + 22];
  const ground = add(bx, by, '', 'b-ground', 1), [gx, gy] = spot(M.goal);
  ground.style.width = `calc(${wide}*var(--p))`; ground.style.height = `calc(${M.h * CELL + HEDGE}*var(--p))`;
  add(gx - 9, gy - 16, '', 'b-goal', 2); for (const [x, y] of [[-5, -7], [5, -5], [0, 1]]) add(gx + x, gy + y, px('b-grass'), 'b-half', 2);
  add(bx, by, px('b-hedges' + n, '', () => [hedges(wide, M.h * CELL + HEDGE + 5, wallsOf(R), 4)]), '', 3);
  // s: the state of the rules. flock: the hero and the sheep behind him, strays: the lost ones, both in the order of s
  const walker = c => add(...spot(c), '', 'b-walker'), looks = new Map();
  let s = M.start, flock = s.row.map(walker), strays = s.lost.map(walker), past = [], tries = 0, backs = 0, busy = false, moving = false, later = null;   // moving: a step is on its way, the next key waits for it. busy: something is shown, no key and no click counts
  const hero = flock[0], belled = flock[1], voices = new Map([...flock.slice(1), ...strays].map((el, i) => [el, i])), writer = add(-146, -124, '', '', 6), other = add(106, -124, '', '', 6), robot = add(-141, -20, '', '', 4);
  add(119, -82, px('mouse'), '', 6);
  const pad = add(-145, -81, [...STEPS, ['Backspace', 'Backspace', 0, 38]].map(([code, name, x, y]) => `<kbd data-code="${code}" style="left:calc(${x}*var(--p));top:calc(${y}*var(--p))">${name}</kbd>`).join(''), 'keypad', 7);
  const key = code => pad.querySelector(`[data-code="${code}"]`);
  const watch = (a, b = a) => { writer.innerHTML = heroPx(keys, lookOf(keys), a); other.innerHTML = heroPx(1 - keys, lookOf(1 - keys), b); };
  const feels = (el, mood, side = looks.get(el) || 'right') => { looks.set(el, side); el.innerHTML = el === hero ? heroPx(keys, lookOf(keys), mood) : px(`b-ball-${mood}-${side}${el === belled ? '-bell' : ''}`, 'burn'); };
  // The lost ones call when the line is over, never in the middle of it
  const lostCall = () => said().then(() => wait(300)).then(() => strays.forEach((el, i) => wait(i * 600).then(() => strays.includes(el) && call(el))));
  const call = el => baa(voices.get(el)), failed = () => { if (++tries === 3) sfx('gem'); };   // the robot comes after 3 failed tries
  const gates = M.gates.map(g => {
    const [x, y] = spot(g.c), at = g.d === 1 ? [x + 12, y - 21] : [x, y + 1], middle = g.d === 1 ? [x + 12, y - 7] : [x, y + 7];
    const b = div('thing b-touch', '', 'button'); b.style.cssText = `--x:${cx + middle[0] - 10};--y:${floor + middle[1] - 10}`; b.dataset.pair = g.pair; b.onpointerdown = () => turn(g.pair);   // not onclick: the long key of the other child would press it again
    area.append(b); mine.push(b);
    return {g, b, middle, bar:add(...at, '', 'b-bar', 4)};
  });
  function draw() {
    for (const {g, b, bar} of gates) { const open = isOpen(g, s); bar.innerHTML = px(`b-bar${g.pair}${g.d === 2 ? 'across' : ''}${open ? '-open' : ''}`); b.classList.toggle('open', open); }
    const helps = tries >= 3, way = helps && !busy ? wayOut(M, s) : [], move = way?.[0] || {}, stuck = !busy && WAY.every((_, d) => { const r = walk(M, s, d); return r.hedge || r.sheep; });
    STEPS.forEach(([code], d) => key(code).classList.toggle('ask', move.d === d));
    key('Backspace').classList.toggle('ask', !way || stuck);   // nowhere to go: the key that takes the last move back hops
    for (const {g, b} of gates) b.classList.toggle('ask', move.pair === g.pair && !isOpen(g, s));
    robot.innerHTML = helps ? px('robot') : ''; calm(helps);
  }
  const stand = (el, c, ms) => { el.style.zIndex = 5 + (c / M.w | 0); return go(el, ...spot(c), ms); };
  const place = ms => { flock.forEach((el, i) => stand(el, s.row[i], ms)); strays.forEach((el, i) => stand(el, s.lost[i], ms)); };
  const calmAll = () => { flock.forEach((el, i) => feels(el, i ? 'calm' : 'idle')); strays.forEach(el => feels(el, 'cry')); };
  const hop = el => { el.classList.remove('b-hop'); void el.offsetWidth; el.classList.add('b-hop'); };

  // A plan that does not work. who: the one who bumps into the gate, and everybody behind falls over, one after the other
  async function bump(who, {g, middle}) {
    busy = true; failed(); draw();
    const el = flock[who], [x, y] = spot(s.row[who]); watch('shock', 'laugh');
    await go(el, x + (middle[0] - x) * .5, y + (middle[1] + 7 - y) * .5, 100); sfx('b-bump'); sparks(middle[0], middle[1], 10); feels(el, 'shock'); await stand(el, s.row[who], 100);
    for (const fallen of flock.slice(who || 1)) { feels(fallen, 'shock'); fallen.classList.add('b-down'); sfx('b-thud'); call(fallen); await wait(170); }
    face('boast'); if (!tell('b-shut')) say('zawbaa-laugh'); await Promise.all([said(), wait(1100)]);
    for (const fallen of flock.slice(who || 1)) { fallen.classList.remove('b-down'); await wait(90); }
    after();
  }
  async function alone() { busy = true; failed(); draw(); sfx('soft'); strays.forEach(hop); feels(hero, 'shock'); face('boast'); if (!tell('b-fetch')) say('zawbaa-laugh'); lostCall(); await Promise.all([said(), wait(900)]); after(); }
  const after = () => { calmAll(); face('grumpy'); watch('idle'); busy = false; draw(); };
  function step(d) {
    if (busy) return; if (moving) { later = d; return; }
    const r = walk(M, s, d), side = d === 1 ? 'right' : d === 3 && 'left';
    if (r.bump >= 0) return bump(r.bump, gates.find(e => e.g === r.gate));
    if (r.alone) return alone();
    if (!r.s) { sfx(r.sheep ? 'soft' : 'b-leaf'); if (r.sheep) { flock.slice(1).forEach(hop); call(flock[1]); } return; }
    past.push({s, flock, strays}); backs = 0;
    if (r.s.lost.length < s.lost.length) { const at = s.lost.indexOf(r.s.row[0]), found = strays[at]; strays = strays.filter(e => e !== found); flock = [hero, found, ...flock.slice(1)]; feels(found, 'calm', 'right'); sfx('gem'); call(found); sparks(...spot(r.s.row[0])); }
    sfx('b-grass'); sfx('b-bell');
    const old = s; s = r.s; flock.forEach((el, i) => { const from = old.row[i], to = s.row[i]; if (i && from !== undefined && Math.abs(to - from) === 1) feels(el, 'calm', to > from ? 'right' : 'left'); });
    if (side) hero.classList.toggle('b-left', side === 'left');
    place(180); if (r.won) return home();
    moving = true; draw(); wait(180).then(() => { moving = false; if (later !== null) { const d = later; later = null; step(d); } });
  }
  function turn(pair) {
    if (busy) return;
    past.push({s, flock, strays}); backs = 0; s = turnPair(s, pair); sfx('b-gate'); wait(200).then(() => sfx('b-latch')); draw();   // one creaks open, the other one falls shut
    for (const {g, middle} of gates) if (g.pair === pair) sparks(...middle, 6);
    tell('b-pair');
  }
  // Takes back one move, a step or a gate. Three in a row: they have given up a plan, so that is a failed try too.
  function back() {
    if (busy) return; if (!past.length) return sfx('soft');
    const turned = String(s.turned); ({s, flock, strays} = past.pop()); if (++backs === 3) failed();
    later = null; sfx('pick'); sfx(turned === String(s.turned) ? 'b-grass' : 'b-latch'); calmAll(); place(120); draw();
  }
  // The hero stands in the grass, and the sheep come one after the other
  async function home() {
    busy = true; draw(); hero.style.zIndex = 4; watch('cheer'); feels(hero, 'cheer'); face('shock'); say('zawbaa-scared'); sfx('win'); const path = [...s.row];
    for (let k = 1; k < flock.length; k++) { flock.slice(k).forEach((el, i) => i < path.length && stand(el, path[i], 180)); await wait(200); go(flock[k], gx + [0, -5, 5, 0][k], gy + k, 80); flock[k].style.zIndex = 9 + k; sfx('b-munch'); hop(flock[k]); await wait(250); call(flock[k]); }
    await wait(700);   // the last one has called before the line
    sparks(gx, gy - 8, 12); tell('b-there'); await Promise.all([said(), wait(1500)]);
    mine.forEach(e => e.remove()); done();
  }
  on('keydown', ev => {
    if (!pad.isConnected || ev.ctrlKey || ev.altKey || ev.metaKey) return;
    const d = STEPS.findIndex(k => k[0] === ev.code); if (d < 0 && ev.code !== 'Backspace') return;
    ev.preventDefault(); if (ev.repeat) return;
    key(ev.code).classList.add('hit'); d < 0 ? back() : step(d);
  });
  const up = code => pad.isConnected && pad.querySelectorAll('.hit').forEach(k => (!code || k.dataset.code === code) && k.classList.remove('hit'));
  on('keyup', ev => up(ev.code)); on('blur', () => up());
  fly(118, 2, 500); face('grumpy'); watch('idle'); calmAll(); place(0); draw(); sfx('b-bell'); lostCall();
});

// How to play: a straight way with one gate, no pair and no plan
const lane = s => { s.put(0, 0, '', 'b-lane top'); s.put(0, 58, '', 'b-lane'); };
const troop = (s, x, count) => {
  const all = Array.from({length:count + 1}, (_, i) => s.put(x - i * 28, 54, i ? px(i === 1 ? 'b-ball-calm-right-bell' : 'b-ball-calm-right', 'burn') : heroPx(guide.keys, lookOf(guide.keys)), 'b-walker', 5));
  return {all, walk:(dx, ms) => Promise.all(all.map((el, i) => s.go(el, x - i * 28 + dx, 54, ms)))};
};
const HOWTO = [
  {line:'b-how1', keys:['KeyW', 'KeyA', 'KeyS', 'KeyD'], bg:'#dcb878', async run(s) {
    lane(s); const t = troop(s, 66, 2); await s.wait(800); for (const k of [1, 2]) { s.light('KeyD', true); await t.walk(k * 28, 500); s.light('KeyD', false); await s.wait(500); }
  }},
  {line:'b-how2', mouse:true, bg:'#dcb878', async run(s) {
    lane(s); troop(s, 40, 1); const big = name => px(name).replace('<i ', '<i style="--p:var(--a)" '), g = s.put(95, 4, big('b-bar0'), 'b-bar'); await s.point(130, 66); await s.wait(600); await s.point(95, 36, 800); await s.press('Mouse');
    g.innerHTML = big('b-bar0-open'); s.sparks(95, 34); await s.wait(700);
  }},
  {line:'b-how3', keys:['Backspace'], bg:'#dcb878', async run(s) {
    lane(s); const t = troop(s, 66, 2); await s.wait(500); await t.walk(28, 500); await s.wait(700); s.light('Backspace', true); await t.walk(0, 300); await s.wait(300); s.light('Backspace', false);
  }}];

// ---------- the scene ----------
const SPOTS = [[-28, 4], [6, -3], [40, 6]];            // where the sheep eat
const LOST = [[-112, 2], [2, 0], [112, 2]];            // where they are in the maze
const TUFTS = [[-40, 14], [-12, 14], [23, 14], [108, 4]];
const GATES = [[-112, -25], [4, -30]];
const TAGS = {sheep:[-29, -28], grass:[108, -24], gate:[-112, -65]};
let yard, now;   // what stands on the stage: {sheep, tufts, gates, tags}, and the kit of this scene
const tag = ({put}, w, x, y) => put(x, y, `<b class="tag box">${w}</b>`, 'word-tag', 7);
const feel = (s, mood, air = 0) => s.innerHTML = px(`b-sheep-${mood}${air || ''}`, 'burn');
const lawn = ({put}) => TUFTS.map(([x, y]) => put(x, y, px('b-grass'), 'actor', 4));
const doors = ({put}, open) => GATES.map(([x, y]) => put(x, y, px(open ? 'b-gate-open' : 'b-gate'), 'actor', 1));
// The hedges stand behind and in front of the sheep
const maze = ({put}) => [put(0, 9, px('b-maze'), 'actor b-hedge', 2), put(0, 16, px('b-front'), 'actor b-hedge', 5)];
const lost = kit => ({gates:doors(kit, true), tufts:[], hedges:maze(kit), sheep:LOST.map(([x, y]) => { const s = kit.put(x, y, '', 'actor b-float', 4); feel(s, 'cry', 2); return s; })});

farmScene('b', {
  fx:true,
  name:'اَلْخِرَافُ', art:['b-sheep-cry2', 'b-sheep-eat'], words:['sheep', 'grass', 'gate'],
  THINGS:{sheep:'🐑', grass:px('b-grass'), gate:px('b-gate')}, SHOWN:{sheep:'b-sheep', grass:'b-grass', gate:'b-gate'},
  ARABIC:{sheep:'خَرُوف', grass:'عُشْب', gate:'بَوَّابَة', 'I see a sheep':'أَرَى خَرُوفًا', 'I see the gate':'أَرَى الْبَوَّابَةَ', 'I open the gate':'أَفْتَحُ الْبَوَّابَةَ', 'I see grass':'أَرَى عُشْبًا'},
  // From b-how1 on: for the puzzle, a maze with gates
  LINES:{'b-start':'ضَاعَتِ الْخِرَافُ! هَيَّا نُسَاعِدُهَا!', 'b-done':'رَجَعَتِ الْخِرَافُ!',
    'b-how1':'اِمْشُوا بِالْحُرُوفِ، وَسَتَتْبَعُكُمُ الْخِرَافُ.', 'b-how2':'اُنْقُرُوا عَلَى الْبَوَّابَةِ لِتَفْتَحُوهَا.', 'b-how3':'اِضْغَطُوا عَلَى الْمِفْتَاحِ لِتَرْجِعُوا خُطْوَةً.',
    'b-pair':'بَوَّابَةٌ تُفْتَحُ، وَأُخْتُهَا تُغْلَقُ!', 'b-lead':'أَوْصِلُوا الْخِرَافَ إِلَى الْعُشْبِ!', 'b-fetch':'خُذُوا الْخَرُوفَ الضَّائِعَ مَعَكُمْ!', 'b-plan':'أَيَّ بَوَّابَةٍ نَفْتَحُ أَوَّلًا؟',
    'b-shut':'الْبَوَّابَةُ مُغْلَقَةٌ!', 'b-there':'وَصَلَتِ الْخِرَافُ!'},
  BUBBLES:{'b-boast':'سَأُطَيِّرُ الْخِرَافَ!'},
  SAY:['I see grass'],   // the other three come before, in end(): "a sheep", "the gate" and "grass" differ by more than one word, so one chain can't hold them
  set(kit) {
    background('b-field'); kit.on('click', ev => { const w = ev.target.closest('.choose .yes')?.dataset.w; if (CALLS[w] && !talking()) sfx(CALLS[w]); }, kit.area);
    now = kit; yard = {gates:doors(kit), tufts:lawn(kit), sheep:SPOTS.map(([x, y]) => { const s = kit.put(x, y, '', 'actor', 3); feel(s, 'eat'); return s; })};
    yard.tags = Object.entries(TAGS).map(([w, at]) => [w, tag(kit, w, ...at)]);
  },

  // He swallows the three words. Then he blows: the gates fly open, the wool fills with air, the sheep fly around him, and the grass grows into a maze.
  async spoil(kit) {
    const {go, face, fly, sparks, wait, storm, heroes} = kit;
    heroes('shock'); for (const [i, s] of yard.sheep.entries()) { feel(s, 'shock'); wait(i * 250).then(() => baa(i)); }
    for (const [i, [, t]] of yard.tags.entries()) { go(t, 68, -62, 400); await wait(400); t.remove(); face('suck', i + 1); sfx('gulp'); await wait(150); }
    face('boast'); sfx('whirl'); storm().classList.add('tumble'); await fly(40, -14, 400);
    for (const [i, g] of yard.gates.entries()) { g.innerHTML = px('b-gate-open'); sparks(GATES[i][0], -45, 8); } sfx('b-gate'); await wait(300);
    for (const air of [1, 2]) { for (const [i, s] of yard.sheep.entries()) { feel(s, 'shock', air); s.style.zIndex = 6; go(s, SPOTS[i][0], SPOTS[i][1] - air * 9, 250); } sfx('b-puff'); await wait(450); }
    for (const [turn, x] of [20, -10, -40, -10, 20].entries()) {
      if (turn % 2) sfx('whirl'); else baa(turn / 2);
      fly(x, -16 - turn % 2 * 8, 300);
      await Promise.all(yard.sheep.map((s, i) => { const a = (i / 3 + turn * .27) * Math.PI * 2; return go(s, Math.round(x + 58 * Math.cos(a)), Math.round(-26 + 16 * Math.sin(a)), 300); }));
    }
    storm().classList.remove('tumble'); fly(68, -44, 600);
    for (const t of yard.tufts) t.remove();
    yard.hedges = maze(kit); for (const e of yard.hedges) e.classList.add('b-grow'); sfx('b-grow');
    await Promise.all(yard.sheep.map((s, i) => { s.style.zIndex = 4; return go(s, ...LOST[i], 700); }));
    for (const s of yard.sheep) { s.classList.add('b-float'); feel(s, 'cry', 2); }
    for (const i of [2, 0, 1]) { baa(i); await wait(300); }
  },

  how:HOWTO, rounds:ROUNDS, round:herd,

  // The children say what they see, then the words fly back out of him: the maze is grass again, the gates shut, and the air leaves the wool
  async end(kit) {
    const {area, go, face, wait, sparks, storm, heroes, crew, first, tell} = kit;
    await sentence(kit, kit, ['I see a sheep'], first, tell, this.acts);
    await sentence(kit, kit, ['I see the gate', 'I open the gate'], 1 - first, tell, this.acts);
    area.append(storm()); crew('', first); yard = lost(kit); face('dizzy'); await wait(700);   // sentence() has cleared the stage
    const back = async (w, left) => { const t = tag(kit, w, 112, -50); face('cry', left); sfx('gem'); await go(t, ...TAGS[w], 450); };
    await back('grass', 2); for (const e of yard.hedges) e.remove(); yard.tufts = lawn(kit); for (const [x, y] of TUFTS) sparks(x, y - 12, 6); sfx('b-grow'); await wait(300);
    await back('gate', 1); for (const [i, g] of yard.gates.entries()) { g.innerHTML = px('b-gate'); sparks(GATES[i][0], -45, 6); } sfx('b-gate'); await wait(300); sfx('b-latch');
    await back('sheep', 0); heroes('laugh');
    for (const [i, s] of yard.sheep.entries()) {   // like a balloon that somebody lets go
      s.classList.remove('b-float'); s.classList.add('tumble'); s.style.zIndex = 6; sfx('b-air');
      feel(s, 'shock', 2); await go(s, i * 40 - 60, -60, 220); feel(s, 'shock', 1); await go(s, 50 - i * 45, -34, 220); feel(s, 'shock'); await go(s, ...SPOTS[i], 260);
      s.classList.remove('tumble'); s.style.zIndex = 3; feel(s, 'eat'); sfx('b-thud'); baa(i); sparks(SPOTS[i][0], SPOTS[i][1] - 20, 6);
    }
    heroes('cheer'); sfx('b-munch'); await wait(1500);
  },

  acts:{
    // b.css shows the open gate of the farm when the game opens the one of level 1. Then the sheep run through.
    open: async thing => {
      const door = thing('gate', 0, 2, 2, 'b-gate-open'), all = [0, 1].map(() => thing('sheep', -120, 8, 1, 'b-sheep-right')); door.classList.add('b-open');
      now.wait(1500).then(() => all.forEach(async (s, i) => { s.style.zIndex = 7; await now.wait(i * 350); if (s.isConnected) { baa(i); sfx('b-grass'); now.go(s, 112 - i * 40, 8, 1100); } }));
      return [door, ...all];
    },
    // They see the grass, and the sheep eat it at once
    see: async (thing, noun) => noun === 'grass' ? [thing('sheep', 36, 6, 1, 'b-sheep-eat')] : []
  }
});
})();

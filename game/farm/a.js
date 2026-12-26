// How a scene of the farm is made. Every scene is its own file, so several people can build at the same time.
// Change only farm/<id>.js, farm/<id>.css, new files in sound/, and tools/*-<id>*.
//
// - Keep everything inside (() => { ... })(): all files share one space for names, and two scenes may both want a "ROUNDS".
// - Pictures: SPRITES['a-thing'] = draw(...) or rows of letters, as in art.js. Put them above farmScene(). Names start with "<id>-".
// - Styles: in farm/<id>.css, every rule starts with .farm-<id>. During a puzzle #area has the class "sliding", which hides the sign and the heroes.
// - Sounds: tools/voice.py reads LINES, ARABIC and SAY of every file here. Write them as below: 'key':'text', no other quotes or braces inside.
//   Then: uv run tools/voice.py a-start cow cow-ar ... (cow-ar: the Arabic of the word, every word needs it), the same with --slow for the English ones, then uv run tools/hear.py. Sources: tools/voice/SOURCES-<id>.md
// - Real recordings: a table in tools/voice/SOURCES-<id>.md like the one in SOURCES.md, names start with "<id>-". Then uv run tools/fx.py <id>, and fx:true in farmScene().
//   sfx('a-cow') plays one, background('a-yard') in set() plays a loop instead of the birds. mixer().music is the way out for music, the tunes are in music.js. How it works: the top of sound.js.
// - Test: node tools/play-farm-<id>.cjs plays the scene with only its own file loaded. It has solve(), which plays one round of your puzzle.
//
// farmScene(id, {...}) adds the scene:
//   name, art       on the map: the name, and the names of two pictures, before and after
//   words           the new words in the order they learn them, 3 at most. A word needs THINGS and ARABIC, if the game does not have them already
//   THINGS          the picture of a new word. SHOWN: the picture it has in a sentence, a name in SPRITES
//   ARABIC          the Arabic of a new word or sentence
//   LINES           what the voice says. Always <id>-start (what they must do now) and <id>-done (at the end). Others as you need, such as 'a-clue'
//   BUBBLES         what Zawba'a means, without a voice. Always <id>-boast
//   SAY             the sentences. The first is built from cards, the next ones differ by one word. see, have and open are there,
//   acts            for another verb: {like: async (thing, noun) => [...]}. thing(noun, x, y, size) puts a picture and gives it back; give back what must go away after it
//   set(kit)        puts the things of the scene on the stage
//   spoil(kit)      Zawba'a has boasted and whirls: change the things on the stage
//   rounds, round   rounds: [{tell:'a-clue', ...your own data}], round: async (kit, one of rounds, keys, number from 0). keys: the child on the keyboard, the other one has the mouse
//   how             how to play, 2 or 3 steps before the first round: [{line:'a-how1', keys:['KeyD'], mouse:true, run: async s => {...}}, ...]. How a step is made: the top of how.js, with
//                   examples for every puzzle there is. The lines stand in LINES. The game shows the screen, who has the keyboard and who the mouse, and the "?" button
//   end(kit)        all is good again, before Zawba'a flies away
//   fx              true: the scene has its own sounds, in sound/fx-<id>.js
//   tune            the name of its tune, see TUNES in music.js. Without it: 'farm'. The puzzle has its own tune with one more instrument for each solved round;
//                   in round() call calm(true) after 3 failed tries. music('name') changes the tune at any time
//   play(kit)       instead of all of this, when a scene goes its own way (the door). It must call kit.win(). Before its game: await kit.how(steps, keys), and kit.how() when it is over
// Only name, art, words, LINES, BUBBLES and SAY are a must. The game itself does the learning, the word memory, the words from memory with 2 old words,
// the change of places in the middle, the progress bar and the sentence.
//
// kit has everything: area, on, loop, wait, said, told, how, miss from play(); P, cx, floor, put, go, heroes, sparks, face, fly, storm, trip, visit from cast();
// tell, crew, call, type, light, sign from wordParts(); and first: the child who begins, 0 or 1, on the left side.
// Use kit.on, kit.loop and kit.wait, never setTimeout or addEventListener: they stop when the children leave.

(() => {
// ---------- pictures ----------
const BANANA = `.......kk. ......knk. ......kyk. .....kyyk. k...kyyyk. kkkkyyyYk. kyyyyyYk.. .kyyyYYk.. ..kkkkk...`;
const PEAR = `....kk.... ....gk.... ...klkk... ...klllk.. ..klwllk.. .klwllllk. .kllllGGk. .klllGGGk. ..kkkkkk..`;
const CARROT = `.....lk.l. .....kGkl. ...kkYGGk. ..kYYYYkk. ..kYYyYYk. .kYYYYYk.. .kYyYYk... .kYYYk.... kYYkk..... kkk.......`;
const FOOD = {apple:SPRITES.fruit, banana:BANANA, pear:PEAR};
SPRITES['a-banana'] = BANANA; SPRITES['a-pear'] = PEAR; SPRITES['a-carrot'] = CARROT;
SPRITES['a-which'] = Object.values(FOOD).map(f => stack(10, 10, [f, 0, 0]));   // nobody knows who eats what
SPRITES['a-apple'] = draw(24, 27, dot => {   // the apple of the sentences
  put2(dot, disc(19, 'k', 'r', 'R', 'r'), 0, 6); put2(dot, disc(19, 'k', 'r', 'R', 'r'), 5, 6); dot('r', 9, 8, 6, 14); dot('R', 8, 21, 8, 3); dot('k', 10, 7, 4, 2);
  dot('w', 4, 11, 3, 4); dot('w', 5, 10, 3, 2); dot('k', 11, 1, 2, 8); dot('k', 13, 0, 8, 5); dot('G', 14, 1, 6, 3); dot('l', 14, 1, 4, 1);
});
const basket = draw(28, 13, dot => {
  for (let y = 2; y < 13; y++) { const a = 1 + (y > 8); dot('k', a, y, 28 - 2 * a); if (y < 12) for (let x = a + 1; x < 27 - a; x++) dot(((x >> 1) + (y >> 1)) % 2 ? 't' : 'N', x, y); }
  dot('k', 0, 0, 28, 4); dot('a', 1, 1, 26, 2);
});
SPRITES['a-basket'] = basket;
SPRITES['a-basket-full'] = stack(28, 21, [BANANA, 1, 2], [PEAR, 17, 2], [SPRITES.fruit, 9, 0], [basket, 0, 8]);   // one of each: nobody can see here who eats what
// The big tree with all its fruit
SPRITES['a-tree'] = stack(68, 78, [draw(68, 78, dot => {
  dot('k', 26, 44, 16, 32); dot('N', 27, 44, 14, 32); dot('n', 36, 44, 5, 32); dot('k', 21, 73, 26, 5); dot('N', 22, 74, 24, 3); dot('n', 36, 74, 10, 3); for (const [x, y] of [[29, 52], [31, 61], [28, 67]]) dot('n', x, y, 4, 1);
}), 0, 0], [puffs(68, 56, [[14, 32, 13], [53, 32, 13], [34, 16, 15], [34, 38, 16], [21, 20, 12], [47, 20, 12], [34, 28, 14]], 'k', 'G', 'g', 'l'), 0, 0],
...[['apple', 12, 28], ['banana', 27, 8], ['pear', 45, 17], ['apple', 31, 26], ['pear', 20, 40], ['banana', 50, 32], ['apple', 38, 41]].map(([f, x, y]) => [FOOD[f], x, y]));

// The animals in a mood, 10 rows higher than the calm ones for the steam. sulk: offended, hungry: tears and the tongue out, eat: full cheeks.
const SHAPES = {
  // brows and eyes: [x, y] of each eye, mouth: [x, y, width]
  cow:{art:SPRITES.cow, w:40, h:30, eyes:[[4, 6], [11, 6]], skin:'w', mouth:[5, 16, 6], inside:'P'},
  hen:{art:SPRITES.hen, w:22, h:22, eyes:[[4, 4]], skin:'w'},
  dog:{art:DOG, w:20, h:16, eyes:[[5, 4], [11, 4]], skin:'t', mouth:[7, 9, 4], inside:'w'}};
const mood = ({art, w, h, eyes, skin, mouth, inside}, how, f) => {
  const bob = how === 'eat' ? f % 2 : how === 'hungry' ? +(f === 1) : 0;
  return stack(w, h + 10, [art, 0, 10], [draw(w, h + 10, dot => {
    for (const [i, [x, y0]] of eyes.entries()) {
      const y = y0 + 10, left = i === 0 && eyes.length > 1;
      dot(skin, x, y, 2, 3);
      if (how === 'sulk') { dot('k', x - 1, y + 1, 4, 1); dot('k', left ? x - 2 : x + 2, y - 2, 2, 1); dot('k', x, y - 1, 2, 1); }   // eyes shut, brows down
      if (how === 'eat') { dot('k', x, y, 2, 1); dot('k', x - 1, y + 1); dot('k', x + 2, y + 1); }
      if (how === 'hungry') { dot('k', x - 1, y - 1, 4, 4); dot('w', x, y, 2, 2); dot('k', x + (f % 2), y + 1); }
    }
    if (mouth) {
      const [x, y0, n] = mouth, y = y0 + 10;
      if (inside === 'P') dot('P', x - 1, y, n + 2, 2);
      if (how === 'sulk') { dot('k', x, y, n, 1); dot('k', x - 1, y + 1); dot('k', x + n, y + 1); }
      if (how === 'hungry') { dot('k', x - 1, y - 1, n + 2, 5); dot('r', x, y, n, 3); dot('p', x + 1, y + 1, n - 2, 4 + bob); }
      if (how === 'eat') bob ? dot('k', x, y, n, 1) : (dot('k', x, y - 1, n, 3), dot('r', x + 1, y, n - 2, 1));
    }
  }), 0, 0], ...(how === 'hungry' ? eyes.map(([x, y]) => [river(h - y - 3, f, 4), x - 1, y + 13]) : []),
  // steam from the head
  ...(how === 'sulk' ? [0, 1].map(k => [puffs(10, 9, [[3, 5, 2 + (f + k) % 2], [6, 4, 3 - (f + k) % 2]], 'k', 'w', 'e', 'w'), k ? Math.min(w - 10, 10 + f) : [1, 0, 2][f], k ? 3 - f : 6 - f * 3]) : []));
};
for (const [name, shape] of Object.entries(SHAPES)) for (const how of ['sulk', 'hungry', 'eat']) SPRITES[`a-${name}-${how}`] = [0, 1, 2].map(f => mood(shape, how, f));

// The dinner table: 180x30, a cloth and two legs
SPRITES['a-table'] = draw(180, 30, dot => {
  for (const x of [12, 160]) { dot('k', x, 14, 8, 16); dot('N', x + 1, 14, 6, 15); dot('n', x + 5, 14, 2, 15); }
  dot('k', 0, 0, 180, 17); for (let y = 1; y < 16; y++) for (let x = 1; x < 179; x++) dot(y > 11 ? (x >> 3) % 2 || y < 14 ? 'R' : '.' : ((x >> 2) + (y >> 2)) % 2 ? 'r' : 'w', x, y);
  for (let x = 0; x < 180; x += 16) dot('.', x, 16, 8, 1);
});
SPRITES['a-plate'] = Array.from({length:8}, (_, y) => Array.from({length:32}, (_, x) => { const d = Math.hypot((x - 15.5) / 16, (y - 3.5) / 4); return d > 1 ? '.' : d > .82 ? 'k' : d > .6 ? 'w' : 'i'; }).join(''));
SPRITES['a-stool'] = draw(24, 12, dot => { dot('k', 0, 0, 24, 5); dot('t', 1, 1, 22, 3); for (const x of [3, 17]) { dot('k', x, 5, 4, 7); dot('N', x + 1, 5, 2, 7); } });
SPRITES['a-bell'] = draw(24, 24, dot => {
  dot('k', 10, 0, 4, 4); dot('Y', 11, 1, 2, 3);
  for (let y = 3; y < 18; y++) { const half = [3, 5, 6, 7, 7, 8, 8, 8, 8, 9, 9, 9, 10, 11, 12][y - 3]; dot('k', 12 - half, y, 2 * half, 1); if (y > 3 && y < 17) { dot('y', 13 - half, y, 2 * half - 2, 1); dot('Y', 10 + half - 3, y, 2, 1); dot('w', 14 - half, y, 2, 1); } }
  dot('k', 9, 18, 6, 5); dot('Y', 10, 18, 4, 4);
});
SPRITES['a-cross'] = draw(12, 12, dot => { for (const [c, at, wide] of [['k', -1, 4], ['r', 0, 2]]) for (let i = c === 'k' ? 0 : 1; i < (c === 'k' ? 12 : 11); i++) for (const x of [i, 11 - i]) dot(c, x + at - (x > i ? 1 : 0), i, wide); });
SPRITES['a-heart'] = `.kk.kk. krrkrrk krwrrrk krrrrrk .krrrk. ..krk.. ...k...`;

// ---------- the rules of the puzzle ----------
// Who eats what. seats: the animals from left to right, food: as it lies there at the start. A clue: {who, not:[...]} does not eat this, {beside, eats}: the one beside this animal eats that.
// Each round has one answer and needs all its clues. tools/feed-a-test.cjs proves it.
const ROUNDS = [
  {tell:'a-clue', seats:['cow', 'hen'], food:['apple', 'banana'], clues:[{who:'cow', not:['apple']}]},
  {tell:'a-cross', seats:['dog', 'cow', 'hen'], food:['banana', 'apple', 'pear'], clues:[{who:'cow', not:['apple', 'banana']}, {who:'hen', not:['apple']}]},
  {tell:'a-beside', seats:['hen', 'dog', 'cow'], food:['apple', 'pear', 'banana', 'carrot'], clues:[{who:'cow', not:['banana', 'pear']}, {who:'hen', not:['banana']}, {beside:'hen', eats:'carrot'}]}];
// plates: the food of each seat, or null
const agrees = (R, c, plates) => { const at = R.seats.indexOf(c.who || c.beside); return c.who ? !c.not.includes(plates[at]) : [at - 1, at + 1].some(i => plates[i] === c.eats); };
const servings = (food, n) => n ? food.flatMap(f => servings(food.filter(g => g !== f), n - 1).map(rest => [f, ...rest])) : [[]];
const answers = (R, clues = R.clues) => servings(R.food, R.seats.length).filter(plates => clues.every(c => agrees(R, c, plates)));
// The first animal from the left that gets the wrong food, -1: all are happy
const wrongSeat = (R, plates) => { const right = answers(R)[0]; return plates.findIndex((f, i) => f !== right[i]); };
// What the robot shows: {seat}: put the food of the hand there, or take the wrong one away. {food}: take it into the hand. {ring}: the bell
function nextMove(R, plates, hand) {
  const right = answers(R)[0], bad = plates.findIndex((f, i) => f && f !== right[i]), i = wrongSeat(R, plates);
  if (i < 0) return {ring:true};
  if (hand) return right.includes(hand) ? {seat:right.indexOf(hand)} : plates.includes(right[i]) ? {seat:plates.indexOf(right[i])} : {food:right[i]};
  return bad >= 0 ? {seat:bad} : {food:right[i]};
}

// ---------- the puzzle on the screen ----------
const foodArt = {apple:'fruit', banana:'a-banana', pear:'a-pear', carrot:'a-carrot'};
const big = (name, cls = '') => px(foodArt[name] || name, cls).replace('<i ', '<i style="--p:calc(var(--a)*2)" ');   // --a: one art pixel, see a.css
const no = html => `<span class="a-no">${html}${px('a-cross')}</span>`;
// A clue card, only pictures: an offended animal and the food it does not eat, or the place beside an animal and the food it loves
const clue = c => c.who ? (SPRITES[`a-${c.who}-sulk`] ? px(`a-${c.who}-sulk`, 'burn') : px(c.who)) + c.not.map(f => no(big(f))).join('')
  : `<span class="a-bench">${px(c.beside)}<b>?</b></span>${big('a-heart')}${big(c.eats)}`;
const CALLS = {cow:'a-cow', hen:'a-hen', dog:'a-dog', apple:'a-crunch'};   // the sound of a thing
const CARDS = ['A', 'S', 'D'], BITE = {apple:'a-crunch', carrot:'a-crunch', pear:'a-munch', banana:'a-munch'};
// keys: the child who holds the letters and the long key. The other one has the food, the red crosses and the bell.
const dinner = ({area, on, wait, said, tell, P, cx, floor, put, go, face, fly, sparks}, R, keys) => new Promise(done => {
  const mine = [], add = (...a) => { const e = put(...a); mine.push(e); return e; };
  const button = (x, y, cls, html = '') => { const b = div('thing ' + cls, html, 'button'); b.style.cssText = `--x:${cx + x};--y:${floor + y}`; area.append(b); mine.push(b); return b; };
  const n = R.seats.length, seatX = R.seats.map((_, i) => (i - (n - 1) / 2) * (n > 2 ? 58 : 72)), row = (k, of, step) => (k - (of - 1) / 2) * step;
  // hand: the food at the mouse. taken: the seat it was taken from with this press. open: the card that is held up. crossed: 'seat food'
  const plates = R.seats.map(() => null), crossed = new Set(), seen = new Set(); let hand = null, taken = null, open = null, held = false, busy = false, tries = 0;

  add(-90, -16, px('a-table'), '', 3);
  const animals = R.seats.map((name, i) => { const low = name === 'cow' ? -8 : -18; if (low < -8) add(seatX[i] - 12, -20, px('a-stool'), '', 1); return add(seatX[i], low, px(name), 'a-animal', 2); });
  const dishes = R.seats.map((_, i) => { add(seatX[i] - 16, -9, px('a-plate'), '', 4); return add(seatX[i], -3, '', 'a-food', 5); });
  const seats = R.seats.map((_, i) => button(seatX[i] - 28, -54, 'a-seat'));
  const notes = R.seats.flatMap((_, i) => R.food.map((f, k) => { const b = button(seatX[i] + row(k, R.food.length, 13) - 6.5, -74, 'a-note', px(foodArt[f])); b.onpointerdown = () => { if (busy) return; const id = i + f; crossed.has(id) ? crossed.delete(id) : crossed.add(id); sfx('a-pencil'); draw(); }; return {b, id:i + f}; }));
  const tray = R.food.map((f, k) => { const b = button(97 + k % 2 * 25, -50 + (k >> 1) * 25, 'a-tray box', big(f)); b.onpointerdown = () => { if (busy || !lies(f)) return; hand = f; sfx('pick'); draw(); }; return b; });
  const cards = R.clues.map((c, k) => add(row(k, R.clues.length, 48), -102, '', 'a-card box', 7));
  const bell = button(108, -84, 'a-bell box', px('a-bell')), space = add(-146, -82, '<kbd data-code="Space">Space</kbd>', 'keypad', 7).firstChild;
  const writer = add(-146, -124, '', '', 6), other = add(106, -124, '', '', 6), robot = add(-142, -63, '', '', 4), holding = add(0, 0, '', 'a-food a-hold', 12);
  const watch = (a, b = a) => { writer.innerHTML = heroPx(keys, lookOf(keys), a); other.innerHTML = heroPx(1 - keys, lookOf(1 - keys), b); };
  const feels = (i, how) => animals[i].innerHTML = how ? px(`a-${R.seats[i]}-${how}`, 'burn') : px(R.seats[i]);
  const lies = f => f !== hand && !plates.includes(f);

  const turn = k => { open = k; cards.forEach((c, i) => { c.classList.toggle('open', i === k); c.innerHTML = i === k ? clue(R.clues[i]) : `<kbd>${CARDS[i]}</kbd>`; }); if (k !== null) seen.add(k); draw(); };
  function draw() {
    const full = !plates.includes(null), hint = tries >= 3 && !busy ? nextMove(R, plates, hand) : {};
    dishes.forEach((d, i) => d.innerHTML = plates[i] ? big(plates[i]) : '');
    tray.forEach((b, k) => { b.firstChild.style.visibility = lies(R.food[k]) ? '' : 'hidden'; b.classList.toggle('ask', hint.food === R.food[k]); });
    seats.forEach((b, i) => { b.classList.toggle('ask', hint.seat === i); b.classList.toggle('to', !!hand); });
    for (const {b, id} of notes) { const is = crossed.has(id); if (is !== !!b.children[1]) is ? b.insertAdjacentHTML('beforeend', px('a-cross')) : b.lastChild.remove(); b.classList.toggle('out', is); }
    cards.forEach((c, k) => c.classList.toggle('ask', !seen.has(k)));   // a card nobody has seen yet hops
    holding.innerHTML = hand ? big(hand) : '';
    space.classList.toggle('hit', held); space.classList.toggle('ask', full && !held && !busy);
    bell.classList.toggle('ready', full && held); bell.classList.toggle('ask', !!hint.ring);
    robot.innerHTML = tries >= 3 ? px('robot') : ''; calm(tries >= 3);
  }
  // Out of the mouth of an animal, high up and down onto somebody
  async function spit(f, x, to) {
    const it = add(x, -26, big(f), 'a-food', 11), from = [x, -26], top = Math.min(from[1], to[1]) - 45;
    for (let t = 0; t <= 1; t += .05) { const y = (1 - t) ** 2 * from[1] + 2 * t * (1 - t) * (2 * top - (from[1] + to[1]) / 2) + t * t * to[1]; go(it, x + (to[0] - x) * t, y); await wait(40); }
    sfx('a-splat'); sparks(to[0], to[1] - 6, 10); return it;
  }
  async function eat() {
    busy = true; hand = null; draw(); sfx('a-bell'); bell.classList.add('shake'); await wait(300); sfx('a-bell'); await wait(700); bell.classList.remove('shake');
    const bad = wrongSeat(R, plates);
    for (let i = 0; i < n && (bad < 0 || i <= bad); i++) { feels(i, 'eat'); sfx(BITE[plates[i]]); await wait(700); if (i !== bad) { sparks(seatX[i], -34); sfx(CALLS[R.seats[i]]); await wait(500); } }   // one after the other, and who likes it says so
    if (bad < 0) {
      sfx('a-belly'); await wait(900); watch('cheer'); face('cry'); sfx('win'); say('a-yummy'); await Promise.all([said(), wait(1800)]);
      mine.forEach(e => e.remove()); return done();
    }
    // The first wrong one spits, onto Zawba'a or one of the heroes in turn. The other plates stay as they are.
    const f = plates[bad], onto = tries++ % 3; plates[bad] = null; dishes[bad].innerHTML = ''; feels(bad, 'sulk'); sfx('a-spit'); sfx('a-huff'); say('a-wrong');
    const it = await spit(f, seatX[bad], [[-118, -26], [126, -106], [-126, -106]][onto]);
    if (onto) { face('boast'); onto === 1 ? watch('laugh', 'shock') : watch('shock', 'laugh'); } else { face('shock'); watch('laugh'); }
    await Promise.all([said(), wait(1500)]); it.remove(); say(onto ? 'zawbaa-giggle' : 'zawbaa-angry'); await said(); if (tries === 3) sfx('gem');   // the robot comes
    tell('a-remember'); R.seats.forEach((_, i) => feels(i)); face('grumpy'); watch('idle'); busy = false; draw();
  }

  seats.forEach((b, i) => {
    b.onpointerdown = () => { if (busy || hand || !plates[i]) return; hand = plates[i]; plates[i] = null; taken = i; sfx('pick'); draw(); };
    b.onpointerup = () => { if (busy || !hand || taken === i) return; plates[i] = hand; hand = null; sfx('a-plate'); draw(); };   // a click with food in the hand, or the end of a drag
  });
  on('pointerup', () => taken = null);
  const follow = ev => { const r = area.getBoundingClientRect(); holding.style.setProperty('--x', (ev.clientX - r.left) / P); holding.style.setProperty('--y', (ev.clientY - r.top) / P + 8); };
  on('pointermove', follow, area); on('pointerdown', follow, area);
  bell.onpointerdown = () => {
    if (busy) return; if (held && !plates.includes(null)) return eat();
    sfx('soft'); tell(plates.includes(null) ? 'a-how2' : 'a-how3');
  };
  const here = () => space.isConnected;   // the round is not over
  on('keydown', ev => {
    if (!here() || ev.ctrlKey || ev.altKey || ev.metaKey) return;
    if (ev.code === 'Space') { ev.preventDefault(); if (!ev.repeat) { held = true; sfx('click'); draw(); } return; }
    const k = CARDS.findIndex(c => 'Key' + c === ev.code); if (k >= 0 && k < cards.length && !ev.repeat) { sfx('a-card'); turn(k); }
  });
  on('keyup', ev => { if (!here()) return; if (ev.code === 'Space') { held = false; draw(); } else if (open !== null && ev.code === 'Key' + CARDS[open]) { sfx('a-card'); turn(null); } });
  on('blur', () => { if (here()) { held = false; turn(null); } });
  fly(-118, 16, 500); face('grumpy'); watch('idle'); turn(null); dishes.forEach((_, i) => wait(i * 200).then(() => sfx('a-plate'))); [0, 1, 2, 3].forEach(i => wait(700 + i * 220).then(() => sfx('step')));   // the plates are laid, and they come to the table
});

// How to play, with a robot that eats batteries: no animal and no food of the rounds
const robotCard = {who:'robot', not:['gem']};
const HOWTO = [
  {line:'a-how1', keys:['KeyA'], async run(s) {
    const c = s.put(75, 38, '<kbd>A</kbd>', 'a-card box'); await s.wait(900); s.light('KeyA', true); c.classList.add('open'); c.innerHTML = clue(robotCard); await s.wait(1800);
    s.light('KeyA', false); c.classList.remove('open'); c.innerHTML = '<kbd>A</kbd>'; await s.wait(500);
  }},
  {line:'a-how2', mouse:true, async run(s) {
    s.put(-30, 52, px('a-table'), '', 3); s.put(39, 20, px('robot'), '', 2); s.put(34, 59, px('a-plate'), '', 4);
    const notes = ['gem', 'battery'].map((f, i) => s.put(34 + i * 17, 2, px(f), 'a-note', 2)), food = s.put(118, 40, px('battery'), 'a-food', 6); await s.point(100, 20); await s.wait(400);
    await s.point(42, 10, 700); await s.press('Mouse', 250); notes[0].insertAdjacentHTML('beforeend', px('a-cross')); notes[0].classList.add('out'); await s.wait(500);
    await s.point(118, 32, 800); await s.press('Mouse', 250); s.go(food, 50, 64, 800); await s.point(50, 56, 800); await s.press('Mouse', 250); s.sparks(50, 54);
  }},
  {line:'a-how3', keys:['Space'], mouse:true, async run(s) {
    const b = s.put(60, 22, px('a-bell'), 'a-bell box'); await s.point(20, 66); await s.wait(500); s.light('Space', true); b.classList.add('ready'); await s.wait(300); await s.point(76, 40, 800);
    s.light('Mouse', true); b.classList.add('shake'); s.sparks(75, 36); await s.wait(600); s.light('Mouse', false); s.light('Space', false); b.classList.remove('shake', 'ready');
  }}];

// ---------- the sound of a thing with its word ----------
// The cow answers when the Arabic of "cow" is over, or a sentence with her: never over a word, and the game waits for her.
// Not after the English word alone: there they must find out themselves what it means. When they have found it, she answers too.
const plainSay = say;
say = key => {
  plainSay(key);
  const [, a, b] = /^(?:(\w+)-ar|I (?:see|have) an? (\w+))$/.exec(key) || [], thing = CALLS[a || b], v = voice;
  if (thing && v && game === 'farm' && level === 'a') v.over = v.over.then(() => { if (voice !== v || !v.ended) return; sfx(thing); return new Promise(r => setTimeout(r, 1000)); });
};

// ---------- the scene ----------
// Each animal has its basket in front of it: x, y of the animal. In the calm picture they are happy.
const FARMYARD = {dog:{x:-32, y:-4}, cow:{x:1, y:-6}, hen:{x:34, y:-4}};
let yard;   // what stands on the stage: {animals, baskets, wishes, tags}
const feel = (name, how) => yard.animals[name].innerHTML = how ? px(`a-${name}-${how}`, 'burn') : px(name);
const tag = ({put}, w, x, y) => put(x, y, `<b class="tag box">${w}</b>`, 'word-tag', 7);
// The yard in order: the tree, the animals, the full baskets
function tidy({put}) {
  yard = {animals:{}, baskets:{}, wishes:[]};
  put(-112, -12, px('a-tree'), 'actor', 1);
  for (const [name, {x, y}] of Object.entries(FARMYARD)) { yard.animals[name] = put(x, y, px(name), 'actor', 2); yard.baskets[name] = put(x, 14, px('a-basket-full'), 'actor', 4); }
}
// The places of the words: over the cow, the hen, and an apple of the tree
const TAGS = {cow:[-4, -40], hen:[40, -32], apple:[-104, -50]};
const MESS = [[-58, 13], [-9, -34], [-20, 12], [-36, -20], [14, 15], [28, 12], [92, 12], [55, 14], [-118, 13]];   // where the food lies after him, also on the heads

farmScene('a', {
  name:'اَلطَّعَامُ', art:['a-cow-sulk', 'a-cow-eat'], words:['cow', 'hen', 'apple'],
  THINGS:{cow:'🐄', hen:'🐔'}, SHOWN:{cow:'cow', hen:'hen', apple:'a-apple'},
  ARABIC:{cow:'بَقَرَة', hen:'دَجَاجَة', 'I see a cow':'أَرَى بَقَرَةً', 'I see a hen':'أَرَى دَجَاجَةً', 'I have an apple':'عِنْدِي تُفَّاحَةٌ', 'I see an apple':'أَرَى تُفَّاحَةً'},
  // From a-how1 on: for the puzzle, who eats what
  LINES:{'a-start':'اِخْتَلَطَ الطَّعَامُ! سَاعِدُوا الْحَيَوَانَاتِ!', 'a-done':'شَبِعَتِ الْحَيَوَانَاتُ!',
    'a-how1':'اِضْغَطُوا عَلَى الْحَرْفِ لِتَرَوُا الصُّورَةَ.', 'a-how2':'ضَعُوا الطَّعَامَ أَمَامَ الْحَيَوَانِ.', 'a-how3':'اِقْرَعُوا الْجَرَسَ مَعًا!',
    'a-clue':'مَنْ يَأْكُلُ مَاذَا؟', 'a-cross':'اُشْطُبُوا مَا لَا يَأْكُلُهُ الْحَيَوَانُ.', 'a-remember':'تَذَكَّرُوا الصُّوَرَ، وَتَكَلَّمُوا مَعًا!', 'a-beside':'مَنْ يَجْلِسُ بِجَانِبِ مَنْ؟',
    'a-wrong':'هٰذَا لَيْسَ طَعَامِي!', 'a-yummy':'مَا أَلَذَّ هٰذَا الطَّعَامَ!'},
  BUBBLES:{'a-boast':'سَأَخْلِطُ كُلَّ الطَّعَامِ!'},
  SAY:['I have an apple', 'I see an apple'],   // the cow and the hen come before, in end(): "a cow" and "an apple" differ by two words, so one chain can't hold them
  fx:true,
  set(kit) {
    background('a-yard'); tidy(kit); kit.on('click', ev => { const b = ev.target.closest('.choose .yes'); if (b && CALLS[b.dataset.w] && !talking()) sfx(CALLS[b.dataset.w]); }, kit.area);
    yard.tags = Object.entries(TAGS).map(([w, at]) => tag(kit, w, ...at));
  },

  // He swallows the three words, then whirls through the baskets, and the food flies around him
  async spoil({put, go, face, fly, sparks, wait, storm, heroes}) {
    heroes('shock');
    for (const [i, t] of yard.tags.entries()) { go(t, 68, -62, 400); await wait(400); t.remove(); face('suck', i + 1); sfx('gulp'); await wait(150); }
    face('boast'); sfx('whirl'); storm().classList.add('tumble');
    await fly(48, -4, 400);
    const food = MESS.map((_, i) => put(34 - (i % 3) * 33, 2, px(['fruit', 'a-banana', 'a-pear'][i % 3]), 'actor', 6));
    for (const name in FARMYARD) { yard.baskets[name].innerHTML = px('a-basket'); feel(name, 'hungry'); }
    sfx('a-cow'); wait(500).then(() => sfx('a-hen')); wait(900).then(() => sfx('a-dog'));   // everybody calls for food
    for (const [turn, x] of [30, 0, -30, -50, -20].entries()) {
      if (turn % 2) sfx('whirl');
      fly(x, -4 - turn % 2 * 8, 260);
      await Promise.all(food.map((f, i) => { const a = (i / 9 + turn * .3) * Math.PI * 2; return go(f, Math.round(x + 46 * Math.cos(a)), Math.round(-26 + 20 * Math.sin(a)), 260); }));
    }
    storm().classList.remove('tumble'); fly(68, -44, 600); sfx('fall');
    await Promise.all(food.map((f, i) => go(f, ...MESS[i], 350)));
    // the baskets: one upside down, one on the head of the hen, one on its side
    const {dog, cow, hen} = yard.baskets; dog.classList.add('over'); hen.classList.add('over'); cow.classList.add('a-tipped');
    await Promise.all([go(hen, 27, -19, 250), go(dog, -99, 14, 250), go(cow, 20, 7, 250)]); sfx('bonk'); sparks(27, -28, 8); sfx('a-hen');
    await wait(1100);   // rivers of tears, then nobody talks to him any more
    sfx('a-huff');
    for (const [name, {x, y}] of Object.entries(FARMYARD)) { feel(name, 'sulk'); if (name !== 'hen') yard.wishes.push(put(x - (name === 'cow' ? 5 : 0), y - (name === 'cow' ? 42 : 30), px('a-which', 'burn'), 'wish box', 4)); }
  },

  how:HOWTO, rounds:ROUNDS,
  async round(kit, R, keys, n) { await dinner(kit, R, keys); if (n < ROUNDS.length - 1) return; for (const name in FARMYARD) feel(name, 'eat'); yard.wishes.forEach(w => w.remove()); },

  // The children say what they see, the yard is in order again, and the words fly back out of him
  async end(kit) {
    const {area, go, face, wait, sparks, storm, heroes, crew} = kit;
    await sentence(kit, kit, ['I see a cow', 'I see a hen'], kit.first, kit.tell);
    area.append(storm()); crew('', kit.first); tidy(kit);   // sentence() has cleared the stage
    await wait(500); face('dizzy');
    for (const [i, [w, [x, y]]] of Object.entries(TAGS).entries()) { const t = tag(kit, w, 118, -50); face('cry', 2 - i); sfx('gem'); await go(t, x, y, 450); sparks(x, y - 6, 6); sfx(CALLS[w]); await wait(500); }
    for (const name in FARMYARD) { feel(name, 'eat'); sfx('a-crunch'); await wait(250); }
    sfx('a-belly'); await wait(900); heroes('cheer'); say('a-yummy'); await Promise.all([kit.said(), wait(1500)]);
  }
});
})();

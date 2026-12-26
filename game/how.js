// How to play: 2 or 3 simple steps before every game, one at a time. Each step is a small moving picture, the key or the mouse button to press, and one line read aloud.
// A scene gives only its steps, the rest is here: who has the keyboard and who the mouse, the big button, the skip button, the "?" in the bar.
// It shows how to play, never the answer of a round: the pictures use words and things that are not in the game.
//
// A step: {line, keys, mouse, bg, run}
//   line    a key of LINES (a farm scene: 'a-how1'), short, to both children
//   keys    the keys of this step, such as ['KeyD', 'Space']. W, A, S and D together stand as on the keyboard
//   mouse   true: this step needs the mouse
//   bg      the colour behind the picture
//   run     async s => {...}: plays the picture once, it is repeated until they go on. The stage is 150x76 art pixels, x and y from its left top corner. s has:
//     put(x, y, html, cls, z)  a thing on the stage         go(el, x, y, ms)  moves it
//     point(x, y, ms)          the arrow of the mouse       press(key, ms)    lights a key, or 'Mouse', for a moment. light(key, on) until it is switched off
//     wait(ms)   sparks(x, y)   loop(fn)
//   A step that is over never goes on: wait, go and press do not come back after it.
let guide = null, asking = null, justSaid = [];   // guide: the steps of the game that is open. asking: a promise while the screen is there, the game stands still until it is done. justSaid: the lines it has read
const NAMES = {Space:'Space', Backspace:'Backspace', ShiftLeft:'Shift', ShiftRight:'Shift'}, nameOf = code => NAMES[code] || code.slice(3);
const learners = keys => keys === undefined ? [me] : [0, 1];
const knowsHow = (steps, keys) => steps.every(s => learners(keys).every(p => save.how[p].includes(s.line)));

SPRITES.mouseLeft = rows(MOUSE).map((r, y) => y < 6 ? [...r].map((c, x) => x < 7 && c === 'w' ? 'Y' : c).join('') : r);
SPRITES.arrow = `kk.......... kwk......... kwwk........ kwwwk....... kwwwwk...... kwwwwwk..... kwwwwwwk.... kwwwwwwwk... kwwwwkkkkk.. kwwkwwk..... kwk.kwwk.... kk..kwwk.... .....kk.....`;

// Opens the screen with the steps of guide. Done when they have gone through it, skipped it or left the game.
function howTo() {
  const {steps, keys, signal} = guide, two = keys !== undefined, known = knowsHow(steps, keys), box = $('how'), was = [line, $('task').textContent];
  const [stage, who] = box.querySelectorAll('.stage, .hands-on'), text = box.querySelector('p'), dots = box.querySelector('.dots'), next = box.querySelector('.main'), skip = $('howskip');
  let n, now, over;
  const P = Math.max(3, Math.floor(Math.min($('area').clientHeight / 140, $('area').clientWidth / 250)));
  dispatchEvent(new Event('blur'));   // the game lets go of every key that is down
  for (const v of ['--p', '--u1']) box.style.setProperty(v, P + 'px'); box.hidden = false; $('askhow').disabled = true; skip.hidden = !known; justSaid = [];
  asking = new Promise(r => over = r);
  const gone = new AbortController();
  const close = done => {
    if (gone.signal.aborted) return;
    gone.abort(); now = null; stage.replaceChildren(); box.hidden = true; $('askhow').disabled = false; hush(); [line, $('task').textContent] = was;
    if (done) { for (const p of learners(keys)) save.how[p] = [...new Set([...save.how[p], ...steps.map(s => s.line)])]; store(); }
    asking = null; over();
  };
  signal.addEventListener('abort', () => close(), {signal:gone.signal});

  // Who does what: with two players both stand there, and the one who works in this step is lit
  const device = {
    board: s => {
      const cross = ['KeyW', 'KeyA', 'KeyS', 'KeyD'].every(k => s.keys.includes(k));
      return `<div class="${cross ? 'cross' : 'keyrow'}">${s.keys.map(k => `<kbd data-k="${k}">${nameOf(k)}</kbd>`).join('')}</div>`;
    },
    mouse: () => `<div class="mice">${px('mouse')}${px('mouseLeft')}</div>`};
  const works = s => ({board:!!s.keys, mouse:!!s.mouse});
  const hand = (p, has, s) => `<div class="box ${works(s)[has] ? 'on' : ''}">${heroPx(p, lookOf(p)).replace('hero idle', 'face')}${works(s)[has] ? device[has](s) : px(has, 'rests')}</div>`;

  function show(k) {
    n = k; const s = steps[n], mine = now = {}, here = fn => (...a) => now === mine ? fn(...a) : new Promise(() => {});
    who.innerHTML = two ? hand(keys, 'board', s) + hand(1 - keys, 'mouse', s) : ['board', 'mouse'].filter(d => works(s)[d]).map(d => hand(me, d, s)).join('');
    text.textContent = LINES[s.line]; dots.innerHTML = steps.map((_, i) => `<i class="${i === n ? 'on' : ''}"></i>`).join('');
    next.textContent = n < steps.length - 1 ? 'التَّالِي' : 'هَيَّا نَلْعَبُ!'; next.focus({preventScroll:true});
    line = s.line; $('task').textContent = 'كَيْفَ نَلْعَبُ؟'; justSaid.push(line); say(line);
    stage.style.background = s.bg || '#c4e9fb';
    let mouse, round = 0;
    const wait = ms => new Promise(r => setTimeout(() => now === mine && r(), ms));
    const light = (key, on) => { if (key === 'Mouse') { who.querySelector('.mice')?.classList.toggle('hit', on); mouse?.classList.toggle('hit', on); } else who.querySelector(`[data-k="${key}"]`)?.classList.toggle('hit', on); };
    const put = (x, y, html = '', cls = '', z = 1) => { const d = div('thing ' + cls, html); d.style.cssText = `--x:${x};--y:${y};z-index:${z}`; stage.append(d); return d; };
    const go = (el, x, y, ms = 0) => { void el.offsetWidth; el.style.transition = ms && !still.matches ? `left ${ms}ms linear,top ${ms}ms linear` : 'none'; el.style.setProperty('--x', x); el.style.setProperty('--y', y); return wait(ms); };
    const kit = {put:here(put), wait, light:here(light), go:here(go),
      point: here((x, y, ms) => { mouse ??= put(x, y, px('arrow'), 'pointer', 20); return go(mouse, x, y, ms); }),
      press: async (key, ms = 450) => { light(key, true); await wait(ms); light(key, false); await wait(120); },
      sparks: here((x, y, n = 8) => { for (let k = 0; k < n; k++) { const e = put(x, y, '', 'spark', 6); e.style.setProperty('--a', rnd(360) + 'deg'); e.onanimationend = () => e.remove(); } }),
      loop: fn => { let last = performance.now(); const f = t => { if (now !== mine || round !== turn) return; fn(Math.min(.05, (t - last) / 1000)); last = t; requestAnimationFrame(f); }; const turn = round; requestAnimationFrame(f); }};
    (async () => { for (;;) { stage.replaceChildren(); mouse = null; who.querySelectorAll('.hit').forEach(e => e.classList.remove('hit')); round++; await s.run(kit); await wait(1100); } })();
  }
  const forward = () => n < steps.length - 1 ? show(n + 1) : close(true);
  next.onclick = forward; skip.onclick = () => close();
  // No key and no click reaches the game. The buttons of the bar still work.
  addEventListener('keydown', ev => {
    ev.stopPropagation(); if (ev.ctrlKey || ev.altKey || ev.metaKey) return;
    if (ev.repeat) return ev.preventDefault();
    if (['Space', 'Enter'].includes(ev.code) && !document.activeElement.closest('button')) { ev.preventDefault(); forward(); }
  }, {capture:true, signal:gone.signal});
  box.onpointerdown = ev => ev.stopPropagation();
  show(0);
  return asking;
}

// ---------- the steps ----------
const HOW = (() => {
  const WATER = '#2f6fdc', NIGHT = '#3b3850', STONE = '#8d8a9e', ICY = '#dff3fd';
  const bubble = () => px('how-bubble', '', () => [disc(30, 'w', 'c', 'C')]), ball = c => px('how-ball' + c, '', () => [disc(20, 'k', c, c.toUpperCase())]);
  const small = html => `<span class="half">${html}</span>`, note = '<b class="note">♪</b>';
  const no = '<b class="nono">🚫</b>', scale = (name, k, cls = '') => px(name, cls).replace('<i ', `<i style="--p:calc(var(--u1)*${k})" `);

  // ----- the pond
  const hover = (line, thing) => ({line, mouse:true, bg:WATER, async run(s) { const b = s.put(94, 20, thing()); await s.point(16, 58); await s.wait(500); await s.point(106, 34, 1200); await s.go(b, 94, 16, 200); await s.go(b, 94, 20, 200); await s.wait(700); }});
  const left = {line:'how-left', mouse:true, bg:WATER, async run(s) { const b = s.put(60, 20, bubble()); await s.point(74, 36); await s.wait(900); await s.press('Mouse'); b.remove(); s.sparks(74, 36); }};
  const follow = {line:'how-follow', mouse:true, bg:WATER, async run(s) { const b = s.put(6, 34, bubble()); await s.point(20, 66); await s.wait(300); s.go(b, 100, 14, 2600); await s.point(66, 42, 1500); await s.point(114, 28, 1100); await s.press('Mouse'); b.remove(); s.sparks(114, 28); }};
  const hatch = {line:'hatch', mouse:true, bg:WATER, async run(s) { const e = s.put(62, 24, px('egg')); await s.point(74, 38); await s.wait(900); await s.press('Mouse', 160); await s.press('Mouse', 160); e.innerHTML = px('chick'); s.sparks(74, 38); await s.wait(600); }};
  const grab = {line:'how-grab', mouse:true, bg:WATER, async run(s) {
    const b = s.put(20, 28, ball('r')); await s.point(60, 60); await s.wait(300); await s.point(30, 38, 700); await s.wait(300); s.light('Mouse', true); await s.wait(400);
    for (const [x, y] of [[60, 14], [90, 34], [50, 40]]) { s.go(b, x, y, 700); await s.point(x + 10, y + 10, 700); }
    await s.wait(500);
  }};
  const drag = {line:'drag', mouse:true, bg:WATER, async run(s) {
    ['r', 'y'].forEach((c, i) => { s.put(24 + i * 62, 40, '', 'how-bin').style.background = PAL[c]; });
    const b = s.put(20, 4, ball('y')); await s.point(30, 14); await s.wait(500); s.light('Mouse', true); await s.wait(250); s.go(b, 95, 48, 1400); await s.point(105, 58, 1400); s.light('Mouse', false); b.remove(); s.sparks(105, 56);
  }};
  const hog = {line:'hog', mouse:true, bg:WATER, async run(s) {
    const b = s.put(112, 6, bubble()); s.put(58, 34, px('hog')); s.put(63, 12, no, '', 4); await s.point(10, 62); await s.wait(600);
    await s.point(40, 14, 700); await s.point(126, 20, 900); await s.press('Mouse'); b.remove(); s.sparks(126, 20);
  }};
  const POND = [[hover('how-hover', bubble), left], [follow, left], [hover('how-egg', () => px('egg')), hatch], [grab, drag], [follow, hog]];

  // ----- the lighthouse: the same keyboard and hands as in the game, half as big
  const keyboard = (s, down) => {
    const el = s.put(0, 21, `<div class="deck">${deckKeys()}</div>`), hands = twoHands(el.querySelector('canvas').getContext('2d'));
    if (down) hands.rest(true, true); else hands.rest(false, false);
    hands.move(1); s.loop(dt => hands.move(dt));
    return {rest:hands.rest, ask(...codes) { hands.reach(codes); el.querySelectorAll('kbd').forEach(k => k.classList.toggle('ask', codes.includes(k.dataset.code))); }};
  };
  const home = {line:'home', keys:['KeyF', 'KeyJ'], bg:NIGHT, async run(s) {
    const k = keyboard(s); s.put(75, 1, 'F J', 'how-fall'); await s.wait(1000); k.ask('KeyF', 'KeyJ'); k.rest(true, true); await s.wait(400); s.light('KeyF', true); s.light('KeyJ', true); await s.wait(1300); s.sparks(75, 12);
  }};
  // text: falls from the sky, codes: the keys for its letters, one after the other. shift: one more key, held with the first letter
  const letters = (line, text, codes, shift) => ({line, keys:[...(shift ? [shift] : []), ...codes], bg:NIGHT, async run(s) {
    const k = keyboard(s, true), f = s.put(75, 1, '', 'how-fall'); let at = 0;
    const draw = () => f.innerHTML = codes.length > 1 ? `<s>${text.slice(0, at)}</s>${text.slice(at)}` : text; draw();
    for (const code of codes) {
      const all = shift && !at ? [shift, code] : [code]; await s.wait(300); k.ask(...all); await s.wait(700);
      for (const c of all) { s.light(c, true); await s.wait(300); } await s.wait(250); all.forEach(c => s.light(c, false)); at++; draw();
    }
    k.ask(); f.remove(); s.sparks(75, 12);
  }});
  const letter = letters('letter', 'D', ['KeyD']), type = letters('type', 'hat', ['KeyH', 'KeyA', 'KeyT']), shift = letters('shift', 'D', ['KeyD'], 'ShiftRight');

  // ----- the house of words. The words here are from our land, they are never asked in this house.
  const cards = s => ['tree', 'hat', 'rope'].map((w, i) => s.put(6 + i * 48, 32, THINGS[w], 'how-card'));
  const look = {line:'learn', mouse:true, async run(s) {
    const all = cards(s); await s.point(20, 14); await s.wait(300);
    for (const i of [0, 1]) { await s.point(30 + i * 48, 62, 600); await s.press('Mouse', 300); all[i].classList.add('seen'); const n = s.put(20 + i * 48, 10, note); s.go(n, 24 + i * 48, 2, 600); await s.wait(500); }
  }};
  const find = {line:'how-find', mouse:true, async run(s) {
    const all = cards(s); s.put(38, 4, 'hat', 'how-word'); s.put(88, 5, scale('speaker', 1.2)); await s.point(16, 26); await s.wait(500); const n = s.put(114, 8, note); await s.go(n, 118, 2, 700); n.remove();
    await s.point(78, 62, 800); await s.press('Mouse'); all[1].classList.add('yes'); s.sparks(75, 50);
  }};
  // The picture and its letters, one key after the other
  const spell = (line, word, pic, sound) => ({line, keys:[...word].map(c => 'Key' + c.toUpperCase()), async run(s) {
    s.put(8, 14, pic, 'how-card'); if (sound) s.put(66, 6, scale('speaker', 1.4)); const all = [...word].map((c, i) => s.put(58 + i * 30, 32, '', 'how-slot')); await s.wait(900);
    for (const [i, c] of [...word].entries()) { all[i].classList.add('cur'); await s.wait(350); s.light('Key' + c.toUpperCase(), true); all[i].textContent = c; all[i].classList.remove('cur'); await s.wait(400); s.light('Key' + c.toUpperCase(), false); }
    s.sparks(28, 32);
  }});
  const again = {line:'how-again', mouse:true, async run(s) {
    const b = s.put(36, 26, 'اِسْمَعُوا', 'how-button'); await s.point(20, 64); await s.wait(400); await s.point(74, 44, 800); b.classList.add('hit'); await s.press('Mouse', 300); b.classList.remove('hit'); for (const x of [58, 86]) s.go(s.put(x, 14, note), x + 4, 2, 800); await s.wait(800);
  }};
  const order = {line:'how-order', mouse:true, async run(s) {
    const words = ['I', 'see', 'fire'], x = [112, 6, 54], place = [12, 40, 88]; s.put(8, 26, '', 'how-line');
    const all = words.map((w, i) => s.put(x[i], 48, w, 'how-word')); await s.point(70, 34); await s.wait(400);
    for (const [i, w] of all.entries()) { await s.point(x[i] + 10, 60, 600); await s.press('Mouse', 250); await s.go(w, place[i], 8, 250); }
    s.sparks(75, 20);
  }};

  // ----- the workshop. row: three places and the robot on the first one
  const row = (s, things) => { const cells = [0, 1, 2].map(i => s.put(21 + i * 36, 2, things[i] || '', 'how-cell')); const bot = s.put(23, 4, px('robot'), 'how-bot', 5); return {bot, cells, turn:d => bot.firstChild.style.rotate = d + 'deg', to:(i, y = 4) => s.go(bot, 23 + i * 36, y, 450)}; };
  const lay = (s, i, art) => s.put(26 + i * 26, 49, px(art), 'how-arrow');
  const plan = {line:'how-plan', keys:['KeyW', 'KeyA', 'KeyS', 'KeyD'], bg:STONE, async run(s) { row(s, ['', '', px('star')]).turn(90); s.put(21, 46, '', 'how-prog'); await s.wait(700); for (const i of [0, 1]) { s.light('KeyD', true); lay(s, i, 'right'); await s.wait(450); s.light('KeyD', false); await s.wait(500); } }};
  const turns = {line:'turns', keys:['KeyW', 'KeyA', 'KeyD'], bg:STONE, async run(s) { const r = row(s, ['', '', px('star')]); s.put(21, 46, '', 'how-prog'); await s.wait(700); for (const [i, k] of ['KeyD', 'KeyW', 'KeyW'].entries()) { s.light(k, true); lay(s, i, i ? 'up' : 'turnR'); await (i ? r.to(i) : (r.turn(90), s.wait(450))); s.light(k, false); await s.wait(450); } }};
  const run = (line, things, get) => ({line, keys:['Space'], bg:STONE, async run(s) {
    const r = row(s, things); r.turn(90); s.put(21, 46, '', 'how-prog'); const all = [0, 1].map(i => lay(s, i, 'right')); await s.wait(700); await s.press('Space');
    for (const i of [0, 1]) { all[i].classList.add('now'); await r.to(i + 1); all[i].classList.remove('now'); if (get && !i) { r.cells[1].innerHTML = ''; s.sparks(76, 20); r.bot.insertAdjacentHTML('beforeend', small(px('battery'))); } }
    s.sparks(112, 20);
  }});
  const rocks = {line:'rocks', keys:['Space'], bg:STONE, async run(s) {
    const r = row(s, ['', px('rock'), px('star')]); [0, 1, 2].forEach(i => s.put(21 + i * 36, 38, '', 'how-cell')); r.turn(180); await s.wait(700); await s.press('Space'); await r.to(0, 40); r.turn(90); await r.to(1, 40); await r.to(2, 40); r.turn(0); await r.to(2, 4); s.sparks(112, 20);
  }};
  const go = run('how-run', ['', '', px('star')]);

  // ----- the ice. The hero is always the child who has the keyboard.
  const child = (s, x, y, pose = 'idle') => { const el = s.put(x, y, '', '', 4), p = guide.keys; const face = how => el.innerHTML = heroPx(p, lookOf(p), how); face(pose); return {el, face}; };
  const slide = {line:'how-slide', keys:['KeyW', 'KeyA', 'KeyS', 'KeyD'], bg:ICY, async run(s) {
    s.put(108, 24, px('boulder')); const h = child(s, 4, 22); await s.wait(800); s.light('KeyD', true); h.face('cheer'); await s.go(h.el, 70, 22, 900); s.light('KeyD', false); h.face('idle'); await s.wait(600);
  }};
  const crack = {line:'how-crack', mouse:true, bg:ICY, async run(s) {
    const it = s.put(56, 20), draw = n => it.innerHTML = px(`logIce${n}`, '', () => [frozen(SPRITES.log, n)]); draw(0); await s.point(30, 60); await s.wait(300); await s.point(76, 40, 700);
    for (let n = 1; n < 5; n++) { await s.press('Mouse', 180); draw(n); } s.sparks(75, 36);
  }};
  const block = {line:'block', keys:['KeyD'], mouse:true, bg:ICY, async run(s) {
    const h = child(s, 4, 22); await s.point(130, 66); await s.wait(400); await s.point(126, 42, 700); await s.press('Mouse'); s.put(108, 24, px('snowblock')); await s.wait(500);
    s.light('KeyD', true); h.face('cheer'); await s.go(h.el, 68, 22, 900); s.light('KeyD', false); h.face('idle'); await s.wait(500);
  }};

  // ----- the house. A piece that is not in the first round
  const piece = (s, x, y, r, name = 'T', cls = '', fill = '#d9873f') => s.put(x, y, turned(name, r).map(([a, b]) => `<i class="${cls || 'brick'}" style="--x:${a};--y:${b};--f:${fill}"></i>`).join(''), 'how-piece', 3);
  const choose = {line:'how-piece', mouse:true, async run(s) {
    ['O', 'T', 'S'].forEach((n, i) => { s.put(112, 2 + i * 25, '', 'how-tray'); piece(s, 114, 23 + i * 25, 0, n, '', ['#d9433b', '#d9873f', '#e8b05c'][i]); });
    await s.point(80, 60); await s.wait(400); await s.point(126, 40, 800); await s.press('Mouse'); await s.go(piece(s, 114, 48, 0), 40, 30, 700); await s.wait(300);
  }};
  const steer = {line:'how-steer', keys:['KeyW', 'KeyA', 'KeyS', 'KeyD'], async run(s) {
    let p = piece(s, 30, 34, 0), x = 30; await s.wait(700);
    for (const k of ['KeyD', 'KeyD', 'KeyW', 'KeyA']) { s.light(k, true); if (k === 'KeyW') { p.remove(); p = piece(s, x, 34, 1); } else await s.go(p, x += k === 'KeyD' ? 28 : -28, 34, 0); await s.wait(400); s.light(k, false); await s.wait(350); }
  }};
  const drop = {line:'how-drop', keys:['KeyS'], async run(s) {
    piece(s, 60, 74, 2, 'T', 'dark'); const p = piece(s, 60, 24, 2); await s.wait(900); s.light('KeyS', true); await s.go(p, 60, 74, 350); s.sparks(72, 62); await s.wait(300); s.light('KeyS', false);
  }};

  // ----- the wind
  const cloud = (s, x, y) => { const el = s.put(x, y); return mood => el.innerHTML = px(`zawbaa-${mood}0`, 'burn', () => [0, 1, 2].map(f => zawbaa(mood, f, 0))); };
  const sneaks = {line:'sneak', keys:['KeyD'], bg:NIGHT, async run(s) {
    const mood = cloud(s, 96, 14), h = child(s, 2, 34); mood('away'); await s.wait(600);
    for (const x of [30, 56]) {
      s.light('KeyD', true); h.face('step'); await s.go(h.el, x, 34, 1000); s.light('KeyD', false); h.face('idle'); if (x === 56) break;
      mood('side'); const a = s.put(88, 4, '!', 'how-word alarm'); await s.wait(500); a.remove(); mood('grumpy'); await s.wait(1300); mood('away'); await s.wait(300);
    }
  }};
  const weighs = {line:'weigh', mouse:true, bg:NIGHT, async run(s) {
    s.put(71, 48, '', 'prop'); const beam = s.put(30, 44, '', 'how-beam', 2), a = s.put(8, 4, px('gem'), 'how-load'), b = s.put(112, 4, px('chest'), 'how-load'); await s.point(60, 62); await s.wait(300);
    await s.point(24, 18, 500); await s.press('Mouse', 250); await s.go(a, 32, 18, 300); await s.point(128, 18, 700); await s.press('Mouse', 250); await s.go(b, 88, 18, 300);
    beam.style.rotate = '8deg'; s.go(a, 32, 12, 200); await s.go(b, 88, 24, 200); await s.wait(600);
    const r = s.put(4, 54, px('rope'), '', 5); await s.point(14, 62, 600); await s.press('Mouse', 250); s.go(r, 38, 18, 600); await s.point(48, 24, 600); await s.press('Mouse', 250); r.remove(); a.insertAdjacentHTML('beforeend', px('tie')); s.sparks(47, 26); await s.wait(500);
  }};
  const storm = {line:'ready', keys:['Space'], bg:NIGHT, async run(s) {
    s.put(58, 36, px('gem') + px('tie'), 'how-load'); await s.wait(900); s.light('Space', true); const wind = Array.from({length:7}, (_, i) => { const e = s.put(0, 4 + i * 10, '', 'streak'); e.style.animationDelay = -i * 37 % 50 / 100 + 's'; return e; });
    await s.wait(500); s.light('Space', false); await s.wait(1200); wind.forEach(e => e.remove()); s.sparks(75, 50);
  }};

  // ----- the pipes: three in a row, the water comes from the left
  const pipes = (s, turned, gate) => {
    s.put(18, 27, '💧', 'end'); s.put(114, 27, '🌰', 'end');
    const all = [0, 1, 2].map(i => { const e = s.put(36 + i * 26, 27, pipeArt('I', gate && i === 1 && 'W'), 'pipe' + (gate && i === 1 ? ' fixed shut' : '')); e.firstChild.style.setProperty('--r', turned && i === 1 ? 0 : 1); return e; });
    return {all, async water() { for (const e of all) { e.classList.add('wet'); await s.wait(250); } s.sparks(122, 40); }};
  };
  const twist = {line:'turn', mouse:true, async run(s) { const p = pipes(s, true); await s.point(40, 68); await s.wait(500); await s.point(76, 42, 700); await s.press('Mouse', 250); p.all[1].firstChild.style.setProperty('--r', 1); await s.wait(700); await p.water(); }};
  const gate = {line:'gates', keys:['KeyW'], async run(s) { const p = pipes(s, false, true); await s.wait(900); s.light('KeyW', true); p.all[1].classList.remove('shut'); await s.wait(450); s.light('KeyW', false); await s.wait(200); await p.water(); }};
  const both = {line:'together', keys:['Space'], mouse:true, async run(s) {
    const p = pipes(s), tap = s.put(62, 1, '🚰', 'how-tap'); await s.point(30, 64); await s.wait(300); s.light('Space', true); tap.classList.add('ready'); await s.point(76, 14, 800); await s.press('Mouse', 350); await p.water(); s.light('Space', false);
  }};

  // ----- the last door
  const torch = {line:'torch', mouse:true, bg:NIGHT, async run(s) {
    s.put(8, 24, '🐱', 'how-card'); const all = [0, 1, 2].map(i => s.put(58 + i * 30, 42, '', 'how-slot' + (i ? '' : ' cur'))), t = s.put(62, 4, px('torch', 'burn').repeat(2), 'how-torch'); await s.point(120, 30); await s.wait(400);
    await s.point(76, 20, 700); await s.press('Mouse'); t.innerHTML = px('torch', 'burn'); all[0].textContent = 'c'; s.sparks(70, 54); await s.wait(500);
  }};

  return {
    mouse: l => POND[l],
    keys: (l, big) => { const {caps, words} = TYPING[big ? 'big' : 'small'][l]; return [home, ...(caps ? [shift] : []), words ? type : letter]; },
    words: (l, big) => l === 4 ? [again, order] : [look, big ? spell('spell', 'hat', THINGS.hat, true) : find],
    robot: (l, big) => [big && l ? turns : plan, go, ...(l > 2 ? [run('power', ['', px('battery'), px('star')], true)] : l === 2 ? [rocks] : [])],
    land: [[slide, crack, block], [choose, steer, drop], [sneaks, weighs, storm], [twist, gate, both], [spell('recall', 'cat', '🐱'), torch]]};
})();

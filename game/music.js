// The music of the game. Loaded after sound.js. All tunes are our own: the notes are at the end of this file, the page plays them itself.
//
// music('farm')       plays a tune, round and round, until another one is chosen. It begins at the end of the bar that plays now. music(): none.
// music('puzzle', 3)  only the first 3 instruments. The same tune again with 4: one more comes in at the next bar, the tune goes on.
// calm(true)          after 3 failed tries: two instruments, a little slower, until the next music() or calm(false).
// hold(true)          silent while a child types from memory, or with only the first letter. hold(false): it comes back, unless the next word begins soon.
// freeze()            the masked man stops the time: everything is silent at once, then his sign. thaw(): the tune and the background are back.
//
// One bar is planned at a time, SOON seconds before it begins, so a slow moment of the page makes no gap.
const SOON = .4;
// Soft computer instruments. wave, cut: what is above this many Hz gets dull. In seconds: up (to full), down (how fast it gets quiet), off (how fast it ends).
// keep: how much is left while the note is held. bend: the pitch slides to this much of it.
const TOOLS = {
  lead:{wave:'square', cut:1500, up:.015, keep:.55, down:.15, off:.05},
  bell:{wave:'triangle', cut:5000, up:.004, keep:0, down:.32, off:.12},
  pluck:{wave:'square', cut:1900, up:.004, keep:0, down:.09, off:.04},
  pad:{wave:'sawtooth', cut:650, up:.18, keep:.8, down:.3, off:.2},
  bass:{wave:'triangle', cut:900, up:.01, keep:.6, down:.2, off:.04},
  tuba:{wave:'sawtooth', cut:520, up:.04, keep:.6, down:.15, off:.05, bend:.965},
  slide:{wave:'square', cut:1100, up:.01, keep:.5, down:.25, off:.06, bend:.55},
  drum:{k:{wave:'sine', from:130, bend:.3, down:.07}, s:{noise:1800, down:.05}, h:{noise:7000, down:.018}, x:{noise:700, down:.35}}};
let tune = null, wanted = null, slower = false, rest, fading = [], noise;   // tune: what plays, wanted: what plays from the next bar on, fading: tunes that ring out

function music(name, n = 9) {
  slower = false; wanted = name ? {name, n} : null;
  if (!name) return cut(.15);
  if (stopped) return;
  mixer(); const now = !tune || TUNES[name].now && tune.name !== name;
  if (now) { cut(.004); tune = begin(name, ac.currentTime + .05); }
  tick();
}
const calm = on => { slower = on; };
function hold(on) {
  clearTimeout(rest);
  if (on) { held = true; levels(); } else rest = setTimeout(() => { held = false; levels(); }, 1500);
}
function freeze() { hush(); stopped = true; levels(); cut(.004); sfx('sign'); }
function thaw() { stopped = false; levels(); if (wanted) music(wanted.name, wanted.n); }

// Ends the tune at once. soft: how slowly, in seconds
function cut(soft) { if (!tune) return; tune.bus.gain.setTargetAtTime(0, ac.currentTime, soft); fading.push({bus:tune.bus, until:ac.currentTime + soft * 8}); tune = null; }
function begin(name, at) {
  const bus = ac.createGain(); bus.gain.value = TUNES[name].loud; bus.connect(mixer().music);
  return {name, bus, at, bar:0, ways:{}};
}
function tick() {
  if (!ac || document.hidden || ears) return;   // nothing new starts while the parrot listens
  fading = fading.filter(o => o.until > ac.currentTime || o.bus.disconnect());
  while (tune && tune.at < ac.currentTime + SOON) {
    if (tune.at < ac.currentTime) tune.at = ac.currentTime + .05;   // the page slept, for example in a hidden tab
    const other = wanted && wanted.name !== tune.name, over = tune.bar === TUNES[tune.name].once;
    if (other || over) {
      fading.push({bus:tune.bus, until:tune.at + 2});
      if (over && !other) { tune = wanted = null; return; }
      tune = begin(wanted.name, tune.at);
    }
    tune.at += playBar(tune, wanted.n); tune.bar++;
  }
}
setInterval(tick, 100);

// Plans one bar and gives back how long it is
function playBar(t, n) {
  const T = TUNES[t.name], turn = Math.floor(t.bar / 8), bar = t.bar % 8, long = 240 / T.speed / (slower ? .85 : 1), of = list => list[turn % list.length];
  T.parts.slice(0, slower ? 2 : n).forEach(([tool, loud, texts, octave]) => {
    const bars = of(texts).split('|'), steps = bars[bar % bars.length].trim().split(/ +/), step = long / steps.length;
    steps.forEach((s, i) => {
      if (s === '-' || s === '.') return;
      let len = 1; while (steps[i + len] === '-') len++;
      const at = t.at + i * step;
      if (tool === 'drum') return note(t, 'drum-' + s, TOOLS.drum[s], TOOLS.drum[s].from, at, .06, loud);
      note(t, tool, TOOLS[tool], octave ? chordNote(of(T.chords).split(' ')[bar], +s, octave) : pitch(s), at, len * step, loud);
    });
  });
  return long;
}
// 'c5', 'f#4' or 'bb3' in Hz
const pitch = s => { const [, l, sign, o] = /^([a-g])([#b]?)(\d)$/.exec(s); return hz({c:0, d:2, e:4, f:5, g:7, a:9, b:11}[l] + (sign === '#') - (sign === 'b') + 12 * o); };
const hz = half => 440 * 2 ** ((half - 57) / 12);
// Note k of a chord such as C, Am or E: 0, 1, 2 are its three notes, 3 is the first one an octave higher
function chordNote(chord, k, octave) {
  const root = {C:0, D:2, E:4, F:5, G:7, A:9, B:11}[chord[0]];
  return hz(root + [0, chord[1] === 'm' ? 3 : 4, 7][k % 3] + 12 * (octave + Math.floor(k / 3)));
}
function note(t, way, I, f, at, long, loud) {
  const from = I.noise ? ac.createBufferSource() : ac.createOscillator(), g = ac.createGain(), up = I.up || .002, end = at + Math.max(long * .94, up), off = I.off || I.down;
  if (I.noise) { from.buffer = hiss(); from.loop = true; }
  else { from.type = I.wave; from.frequency.setValueAtTime(f, at); if (I.bend) from.frequency.exponentialRampToValueAtTime(f * I.bend, end); }
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(loud, at + up); g.gain.setTargetAtTime(loud * (I.keep || 0), at + up, I.down);
  if (way.startsWith('drum')) g.gain.setTargetAtTime(0, at + up, I.down); else g.gain.setTargetAtTime(0, end, off);
  t.ways[way] ??= wayOut(t, I); from.connect(g).connect(t.ways[way]); from.start(at); from.stop(end + off * 7);
  from.onended = () => g.disconnect();
}
// Every instrument of a tune has one filter
function wayOut(t, I) {
  const f = ac.createBiquadFilter(); f.type = I.noise ? 'bandpass' : 'lowpass'; f.frequency.value = I.noise || I.cut || 400; f.Q.value = .5; f.connect(t.bus);
  return f;
}
function hiss() {
  if (!noise) { noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  return noise;
}

// ---------- the notes ----------
// speed: beats in a minute, 4 in a bar. chords: one for each of 8 bars; a second list is for every second time round, and so on, so the loop changes.
// parts: [instrument, loudness, [what it plays the 1st time, the 2nd time, ...], octave]. With an octave the numbers are notes of the chord, see chordNote().
// Bars are cut by |, a bar has as many equal steps as it has signs: a note, - holds it, . is a rest. Fewer than 8 bars begin again.
// once: ends after this many bars. now: does not wait for the end of the bar.
//
// The melody of the island. "One step up, look around, come back down": bars 1-2, the same one step lower in 3-4. All other tunes are made from it.
const MELODY = 'c5 - c5 e5 g5 - e5 - | f5 e5 d5 - a4 - - - | b4 - b4 d5 f5 - d5 - | e5 d5 c5 - g4 - - - | c5 - c5 e5 g5 - e5 - | a5 - g5 - e5 - - - | f5 e5 d5 - g5 - b4 - | c5 - - - - - . .';
const IN_C = 'C Dm G C C Am G C', IN_F = 'F C F G Am G F G', IN_A = 'Am Dm Em Am F C E Am';
const TUNES = {
  island:{speed:106, loud:.34, chords:[IN_C, IN_C, IN_F, IN_C], parts:[
    ['lead', .3, [MELODY, '.', 'a5 - g5 f5 c5 - f5 - | g5 - e5 - c5 - - - | a5 - g5 f5 c5 - f5 - | g5 - - - d5 - - - | e5 - e5 d5 c5 - a4 - | b4 - c5 d5 g4 - - - | a4 - c5 - f5 - e5 - | d5 - - - g4 - b4 -', MELODY]],
    ['bass', .5, ['0 - . 0 2 - 0 .', '0 - - . 2 - - .'], 3],
    ['pluck', .16, ['. 1 2 1 . 1 2 1', '0 1 2 1 3 1 2 1'], 4],
    ['bell', .42, ['. | . | . | . . . . g5 - e5 - | . | . | . | . . e5 - g5 - c6 -', MELODY, '.', '. . . . . . g5 - | . . . . f5 - - - | . . . . . . f5 - | . . . . e5 - - - | . . . . . . g5 - | . . . . c6 - - - | . . . . . . d5 - | e5 - g5 - c6 - - -']],
    ['drum', .16, ['k . h . s . h .', 'k . h h s . h .']]]},
  farm:{speed:138, loud:.36, chords:[IN_C, IN_C, IN_F], parts:[
    ['pluck', .5, ['c5 . e5 c5 g5 . e5 c5 | f5 . d5 . a4 . d5 . | b4 . d5 b4 f5 . d5 b4 | e5 . c5 . g4 . c5 . | c5 . e5 c5 g5 . e5 c5 | a5 . g5 . e5 . g5 . | f5 e5 d5 . g5 . b4 . | c5 . g4 . c5 . . .', '.',
      'a5 . f5 . c5 . f5 . | g5 . e5 . c5 . e5 . | a5 . f5 . c5 . f5 . | g5 . b4 . d5 . g5 . | e5 . c5 . a4 . c5 . | d5 . b4 . g4 . b4 . | a4 . c5 . f5 . a5 . | g5 f5 e5 d5 g5 . . .']],
    ['bass', .55, ['0 . . . 2 . . .'], 3],
    ['pluck', .15, ['. . 1 . . . 1 .', '. . 1 . . 1 1 .'], 4],
    ['pluck', .15, ['. . 2 . . . 2 .', '. . 2 . . 2 2 .'], 4],
    ['bell', .4, ['. . . . . . . . | . . . . . . a5 f5 | . | . . . . . . g5 e5 | . | . . . . . . c6 a5 | . | . . . . e5 g5 c6 .', 'c5 . e5 c5 g5 . e5 c5 | f5 . d5 . a4 . . . | b4 . d5 b4 f5 . d5 b4 | e5 . c5 . g4 . . . | c5 . e5 c5 g5 . e5 c5 | a5 . g5 . e5 . . . | f5 e5 d5 . g5 . b4 . | c5 . e5 g5 c6 . . .', '.']],
    ['drum', .2, ['k . h . s . h .', 'k . h . s . h h']]]},
  puzzle:{speed:88, loud:.5, chords:['C Am F G C Am Dm G', 'Am F C G Am F Dm G'], parts:[
    ['pluck', .3, ['0 . 1 2 . 1 2 .', '0 . 2 1 . 2 3 .'], 4],
    ['bass', .5, ['0 - - - - - . .', '0 - - - 2 - - .'], 3],
    ['bell', .4, ['c5 . e5 . g5 - - - | . | f5 e5 d5 - a4 - - - | . | c5 . e5 . g5 - - - | . . . . a5 - g5 - | f5 - d5 - - - . . | .', '. | c5 . f5 . a5 - - - | . | b4 . d5 . g5 - - - | . | a5 - g5 - e5 - - - | . | g4 - b4 - d5 - - -']],
    ['drum', .13, ['h . . h . . h .', 'k . h . . . h h']],
    ['lead', .16, ['. | e4 - - - c4 - - - | . | d4 - - - g4 - - - | . | c4 - - - e4 - - - | . | b3 - - - d4 - - -', 'e4 - - - - - . . | . | g4 - - - - - . . | . | e4 - - - - - . . | . | f4 - - - - - . . | .']]]},
  night:{speed:72, loud:.48, chords:[IN_A, 'F C F C Dm Am Dm E', IN_A], parts:[
    ['bell', .5, ['a4 - a4 c5 e5 - c5 - | d5 c5 a4 - f4 - - - | g4 - g4 b4 d5 - b4 - | c5 b4 a4 - e4 - - - | a4 - a4 c5 f5 - c5 - | g5 - e5 - c5 - - - | d5 c5 b4 - e5 - g#4 - | a4 - - - - - . .', 'a5 - g5 f5 c5 - - - | . . g5 - e5 - - - | a5 - g5 f5 c5 - - - | . . e5 - g5 - - - | f5 - e5 d5 a4 - - - | . . c5 - e5 - - - | d5 - f5 - a5 - - - | g#5 - - - e5 - - -', '.']],
    ['bass', .45, ['0 - - - - - 2 -', '0 - - - 2 - - -'], 3],
    ['pad', .13, ['1 - - - - - - .'], 4],
    ['pad', .13, ['2 - - - - - - .'], 4],
    ['pluck', .14, ['. . 3 . . . 4 .', '. 0 . 2 . 3 . 2'], 4],
    ['lead', .17, ['.', '.', 'a4 - a4 c5 e5 - c5 - | d5 c5 a4 - f4 - - - | g4 - g4 b4 d5 - b4 - | c5 b4 a4 - e4 - - - | a4 - a4 c5 f5 - c5 - | g5 - e5 - c5 - - - | d5 c5 b4 - e5 - g#4 - | a4 - - - - - . .']]]},
  door:{speed:148, loud:.34, chords:['Am Am F G Am Am F E', 'F G Am Am F G C E'], parts:[
    ['lead', .34, ['a4 a4 . c5 e5 - c5 - | d5 c5 a4 - e4 - - - | a4 a4 . c5 f5 - c5 - | b4 - d5 - g5 - - - | a4 a4 . c5 e5 - c5 - | d5 c5 a4 - e5 - - - | f5 e5 d5 c5 a4 - c5 - | b4 - - - e5 - - -', 'c5 c5 . f5 a5 - f5 - | g5 f5 d5 - b4 - - - | c5 c5 . e5 a5 - e5 - | g5 f5 e5 - c5 - - - | f5 f5 . a5 c6 - a5 - | b5 a5 g5 - d5 - - - | c5 - e5 - g5 - c6 - | b5 - - - g#5 - e5 -']],
    ['bass', .55, ['0 0 . 0 0 . 2 0', '0 0 3 0 0 3 2 0'], 3],
    ['pluck', .2, ['0 1 2 3 2 1 2 1', '3 2 1 2 3 2 1 0'], 4],
    ['drum', .3, ['k . h h s . h k', 'k . h k s . h h']],
    ['pad', .13, ['2 - - - - - - .'], 4]]},
  win:{speed:160, loud:.42, once:2, now:true, chords:['C C'], parts:[
    ['lead', .34, ['c5 . c5 e5 g5 . a5 b5 | c6 - - - - - . .']],
    ['lead', .22, ['g4 . g4 c5 e5 . f5 g5 | e5 - - - - - . .']],
    ['bass', .55, ['c3 . c3 . g3 . g3 . | c3 - - - - - . .']],
    ['bell', .4, ['. | c6 e6 g6 e6 g6 - - -']],
    ['drum', .3, ['k . k . s . s s | x . . . . . . .']]]},
  // Zawba'a: the melody, but low, too heavy, half of the notes beside the right ones, and he stumbles
  zawbaa:{speed:104, loud:.5, now:true, chords:['Cm Cm'], parts:[
    ['tuba', .6, ['c3 - c3 eb3 gb3 - eb3 - | f3 e3 d3 - ab2 - - . | b2 - b2 d3 gb3 - . . | eb3 . db3 c3 . f#2 g2 - | c3 - c3 eb3 gb3 - eb3 - | ab3 - gb3 - e3 - - . | f3 e3 eb3 d3 db3 c3 b2 bb2 | c3 - - . . . c3 .',
      'c3 . . c3 eb3 gb3 - . | f3 - e3 - ab2 - . . | b2 . . b2 d3 gb3 - . | eb3 d3 db3 c3 g2 - - . | c3 c3 . eb3 . gb3 . a3 | ab3 - - - e3 - - . | f3 . eb3 . db3 . b2 . | c3 - . b2 c3 - . .']],
    ['drum', .4, ['x . . . k . s . | k . . k k . s . | k . . . k . s . | k . k . . s s . | k . . . k . s . | k . . k k . s . | k k . k k . k . | k . . . x . . .']],
    ['lead', .26, ['. | . . . . . . c5 b4 | . | . . . . g4 . gb4 . | . | . . . . . . c5 db5 | . | . . . . b4 c5 . gb4', '. . . . . . gb4 . | . . . . c5 - b4 - | . . . . . . f4 . | . . . . . . . . | c5 - c5 eb5 gb5 - e5 - | . | f5 e5 d5 - a4 - ab4 - | .']]]},
  // and what is left of it when he falls on his head
  trip:{speed:108, loud:.55, once:2, now:true, chords:['Cm Cm'], parts:[
    ['slide', .3, ['c5 . b4 gb4 . f4 . d4 . . c#4 . . . a3 . | . . e3 - . . . . c3 - - - . . . .']],
    ['tuba', .55, ['c3 - . . gb2 - . . . . . . . . . . | . . . . . . . . c2 - - - . . . .']],
    ['drum', .4, ['x . . k . s . . k . . s . . k . | . . . . . . . . x . . . . . . .']],
    ['bell', .26, ['. | . . . . . . . . . . . . c6 . gb6 .']]]}
};

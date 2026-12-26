// Everything about sound. Loaded before the game, which uses: say, quiet, later, sfx, background, hush, levels, hear, squawk.
//
// Four groups: voice, effects, background, music.
// The voices are plain <audio> elements: from file:// a sound file that goes through Web Audio is silent in Chromium.
// All other sounds come as text in sound/fx.js (made by tools/fx.py) and go through the mixer: mixer().effects, .background and .music.
// To check the words after a change here: tools/record-sound.cjs.
// Nothing clips: a voice is at most VOICE loud, everything else together at most REST, and VOICE + REST < 1.
const VOICE = .7, REST = .28, LEVEL = {effects:.45, background:.4, music:.4}, UNDER = .2;   // UNDER: what is left of the others while somebody speaks
let voice, ac, out, mic = false, ears = false, held = false, stopped = false;   // held: no music, a child types from memory. stopped: the masked man has stopped the time.
// mic: the microphone is on and the game says nothing. ears: also while the browser asks for it

function mixer() {
  if (out) { if (ac.state === 'suspended') ac.resume(); return out; }
  ac = new AudioContext(); out = {};
  const limit = ac.createWaveShaper(), N = 2001;   // quiet sounds go through as they are, loud ones bend and never pass REST
  limit.curve = Float32Array.from({length:N}, (_, i) => REST * Math.tanh((i / (N - 1) * 2 - 1) / REST)); limit.connect(ac.destination);
  for (const g of ['voice', ...Object.keys(LEVEL)]) { out[g] = ac.createGain(); out[g].gain.value = 0; out[g].connect(g === 'voice' ? ac.destination : limit); }
  Object.values(clips).flat().forEach(decode); levels();
  return out;
}
const talking = () => !!voice && !voice.done;
// Brings every group to where it must be now, always in a soft move: down fast, up slowly.
function levels() {
  if (!out) return;
  const on = save.sound && !document.hidden && !ears, to = (g, v, soft) => out[g].gain.setTargetAtTime(v, ac.currentTime, soft);
  to('voice', +on, .01);
  for (const g in LEVEL) {
    const off = !on || stopped && g !== 'effects', none = off || held && g === 'music';
    to(g, none ? 0 : LEVEL[g] * (talking() ? UNDER : 1), off ? .005 : none || talking() ? .06 : g === 'effects' ? .1 : .35);
  }
}
addEventListener('pointerdown', () => out && mixer(), true);   // the browser may hold the sound until the first click

// ---------- voices, one at a time ----------
function speaks(v) { voice = v; levels(); v.over.then(() => { v.done = true; levels(); }); }
function say(key) {
  voice?.pause(); voice = null; levels();
  if (!save.sound || mic) return;
  const v = new Audio(`sound/${key.toLowerCase().replaceAll(' ', '-')}.mp3`); v.volume = VOICE;
  // over when it ends, stops or fails (browsers block sound before the first click), at most after 9 s. A hidden tab only holds it
  v.over = new Promise(r => { v.onended = v.onerror = r; v.onpause = () => document.hidden || r(); if (!document.hidden) v.play().catch(r); setTimeout(r, 9000); });
  speaks(v);
}
// Waits for the sound that plays now, and for the one that replaces it. Without a sound it goes on at once.
async function quiet() { for (let v; v !== voice;) { v = voice; await v?.over; } }
// Says a line when nothing else is being said, so it never cuts a word of a game. ok: is the line still true then?
async function later(key, ok) {
  do { await quiet(); await new Promise(r => setTimeout(r, 400)); } while (voice && !voice.done);
  if (ok()) say(key);
}

// ---------- effects ----------
// Real recordings: name: [{text, long, sound}], more than one when there are versions (step1, step2: sfx('step') plays any of them). A farm scene adds its own with fx:true, see farm/a.js.
const clips = {};
function addSounds(pack) {
  for (const [name, c] of Object.entries(pack)) { const [text, long] = [c].flat(), clip = {text, long}; (clips[name.replace(/\d+$/, '')] ??= []).push(clip); if (ac) decode(clip); }
}
function decode(clip) { clip.ready = ac.decodeAudioData(Uint8Array.from(atob(clip.text), c => c.charCodeAt(0)).buffer).then(s => { clip.sound = s; clip.text = ''; }); }
// Short tunes on one wooden bar of a marimba: [note in Hz, start, loudness]
const BAR = 783, WOOD = {right:[[784,0],[1047,.1]], wrong:[[196,0,.5],[156,.12,.5]], soft:[[196,0,.3]],
  win:[[523,0],[659,.1],[784,.2],[1047,.3],[784,.42],[1047,.5]]};
// 8-bit sounds, where they fit better than real ones: [note, start, length, loudness] in Hz and seconds
const SFX = {
  minute:[[880,0,.12,.03],[660,.15,.2,.03]], gem:[[988,0,.06],[1319,.06,.16]],
  suck:[[147,0,.12,.04],[196,.12,.12,.04],[262,.24,.12,.04],[349,.36,.12,.04],[466,.48,.2,.04]], gulp:[[330,0,.05],[165,.06,.1]],
  bonk:[[110,0,.12,.1],[82,.12,.2,.1],[1175,.3,.05,.03],[1397,.38,.05,.03],[1175,.46,.05,.03]],
  stop:[[1568,0,.06,.04],[784,.12,.08,.04],[392,.24,.12,.04],[196,.4,.4,.05]], warp:[[1760,0,.04,.04],[2349,.05,.05,.04],[1175,.11,.06,.04]],
  sign:[[82,.55,.7,.14],[123,.55,.5,.06],[55,.6,.8,.1]],
  gift:[[392,0,.08],[523,.08,.08],[659,.16,.08],[784,.24,.08],[1047,.32,.08],[1319,.4,.08],[1568,.48,.35]]};
// The letters of a word climb up a small tune, and the last one always ends it: right letter number i of n
const letterNote = (i, n) => 523 * 2 ** ((i === n - 1 ? 12 : [0, 4, 7, 9, 7, 4][i % 6]) / 12);
const ringing = new Set();   // the effects that play now
function ring(name, from, loud, at = 0, long) {
  const g = ac.createGain(), t = ac.currentTime + at, one = {name, from, g};
  from.connect(g).connect(out.effects); g.gain.setValueAtTime(loud, t); from.start(t);
  if (long) { g.gain.setValueAtTime(loud, t + long * .7); g.gain.linearRampToValueAtTime(0, t + long); from.stop(t + long); }
  ringing.add(one); from.onended = () => { ringing.delete(one); g.disconnect(); };
}
function play1(name, clip, rate, loud = 1, at = 0) {
  const go = () => { const from = ac.createBufferSource(); from.buffer = clip.sound; from.playbackRate.value = rate; ring(name, from, loud, at); };
  clip.sound ? go() : clip.ready.then(go);
}
// i, n: only for 'letter', see letterNote
function sfx(name, i, n) {
  if (!save.sound || ears || document.hidden || stopped && name !== 'sign') return;
  mixer();
  const wood = name === 'letter' ? [[letterNote(i, n), 0]] : WOOD[name], all = clips[name];
  if (wood) for (const [f, at, loud] of wood) play1(name, clips.marimba[0], f / BAR, loud, at);
  else if (SFX[name]) for (const [f, at, long, loud = .06] of SFX[name]) { const o = ac.createOscillator(); o.type = 'square'; o.frequency.value = f; ring(name, o, loud * 2, at, long); }
  else play1(name, all[Math.floor(Math.random() * all.length)], .96 + Math.random() * .08);   // never twice exactly the same
}
// Stops the voice and every effect, for example when they leave a game. Only the click of the button that did it may end.
function hush() {
  voice?.pause();
  for (const one of ringing) if (one.name !== 'click') { const t = ac.currentTime; one.g.gain.cancelScheduledValues(t); one.g.gain.setTargetAtTime(0, t, .015); one.from.stop(t + .1); ringing.delete(one); }
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) hush(); else if (talking()) voice.play?.().catch(() => {});   // the line goes on where it was
  levels();
});

// ---------- background ----------
// One at a time, round and round without a gap, from one to the next in a soft move. No name: none.
let air;
function background(name) {
  if (air?.name === name) return;
  if (air) { const {g, from} = air, t = ac.currentTime; g.gain.setTargetAtTime(0, t, .2); from?.stop(t + 1); air = null; }
  const clip = clips[name]?.[0]; if (!clip) return;
  mixer();
  const mine = air = {name, g:ac.createGain()}; mine.g.gain.value = 0; mine.g.connect(out.background);
  clip.ready.then(() => {
    if (air !== mine) return;
    const from = mine.from = ac.createBufferSource(), edge = (clip.sound.duration - clip.long) / 2;
    from.buffer = clip.sound; from.loop = true; from.loopStart = edge; from.loopEnd = edge + clip.long; from.connect(mine.g);
    mine.g.gain.setTargetAtTime(1, ac.currentTime, .4); from.start(0, edge);
  });
}

// ---------- the microphone ----------
// The voice of a child is only an array in the memory of this page, until the parrot has said it back. Never save it, never send it,
// never put it in a Blob (the browser can write that to the disk), and never use the speech service of the browser (it can send the voice to a server).
const LONGEST = 3, HUSH = .7, BLOCK = 2048;   // seconds, seconds of silence after the word, samples
// Where somebody speaks, [first, last] block, or null. power: how loud each block is. The quietest blocks are the noise of the room.
function voiced(power) {
  const room = [...power].sort((a, b) => a - b)[Math.floor(power.length / 10)], least = Math.min(.05, Math.max(.012, room * 3));
  const at = power.flatMap((p, i) => p > least ? [i] : []);
  return at.length > 2 ? [at[0], at.at(-1)] : null;
}
// Hears one word. Gives back its sound, or null when nobody spoke. Throws without a microphone, after a "no", and when they leave the game.
// level: called when the microphone is on, and then with the loudness of each block
async function hear(signal, level) {
  mixer(); ears = true; levels();   // silent from the question on, so nothing is left in the room when it listens
  const asked = navigator.mediaDevices.getUserMedia({audio:true}), gone = new Promise((_, no) => signal.addEventListener('abort', no, {once:true}));
  let dead, from, tape;
  try {
    const stream = await Promise.race([asked, gone, new Promise((_, no) => setTimeout(no, 20000))]);   // nobody answers the question
    mic = true; voice?.pause(); level(0);
    const power = [], blocks = [];
    from = ac.createMediaStreamSource(stream); tape = ac.createScriptProcessor(BLOCK, 1, 1);   // old, but the only one that gives the samples without a file of its own or a Blob
    await Promise.race([gone, new Promise((done, broken) => {
      const alive = () => { clearTimeout(dead); dead = setTimeout(broken, 3000); };
      alive(); from.connect(tape).connect(ac.destination);
      tape.onaudioprocess = ev => {
        const b = ev.inputBuffer.getChannelData(0).slice(), p = Math.sqrt(b.reduce((s, x) => s + x * x, 0) / BLOCK);
        alive(); blocks.push(b); power.push(p); level(p);
        const v = voiced(power), sec = n => n * BLOCK / ac.sampleRate;
        if (sec(blocks.length + 1) > LONGEST || v && sec(blocks.length - 1 - v[1]) >= HUSH) { tape.onaudioprocess = null; done(); }
      };
    })]);
    const v = voiced(power); if (!v) return null;
    const word = blocks.slice(Math.max(0, v[0] - 2), v[1] + 4), sound = ac.createBuffer(1, word.length * BLOCK, ac.sampleRate);
    word.forEach((b, i) => sound.copyToChannel(b, 0, i * BLOCK));
    return sound;
  } finally {
    clearTimeout(dead); mic = ears = false; levels(); if (tape) tape.onaudioprocess = null; from?.disconnect(); tape?.disconnect();
    asked.then(s => s.getTracks().forEach(t => t.stop()), () => {});   // also when the answer comes too late
  }
}
// The parrot says it back, higher and faster, and always about as loud as the game. It is the voice that speaks now, so say() and hush() stop it.
// mouth: called all the time with how loud it is just now, 0 to 1
function squawk(sound, signal, mouth) {
  if (!save.sound) return;
  mixer();
  const from = ac.createBufferSource(), g = ac.createGain(), top = sound.getChannelData(0).reduce((m, x) => Math.max(m, Math.abs(x)), 0);
  from.buffer = sound; from.playbackRate.value = 1.6; g.gain.value = Math.min(8 * VOICE, .6 / top); from.connect(g).connect(out.voice);
  const stop = () => from.stop(), long = sound.duration * 1000;
  voice?.pause(); signal.addEventListener('abort', stop); from.start();
  const wave = sound.getChannelData(0), start = ac.currentTime; let open = true;
  (function move() {
    if (!open) return;
    const at = Math.floor((ac.currentTime - start) * 1.6 * ac.sampleRate); let loud = 0;
    for (let i = at; i < at + 1024; i++) loud = Math.max(loud, Math.abs(wave[i] || 0));
    mouth(loud / top); requestAnimationFrame(move);
  })();
  const over = new Promise(r => { from.onended = r; setTimeout(r, long); }).then(() => { open = false; from.disconnect(); from.onended = null; signal.removeEventListener('abort', stop); if (voice === v) voice = null; });   // nothing holds the voice of the child any more
  const v = {over, pause:stop}; speaks(v);
  return over;
}

// ---------- index.html#sounds ----------
// Every sound with a button. For the parents, no link in the game leads here.
function soundsPage() {
  const button = (what, name, text = name) => `<button data-${what}="${name}">${text}</button>`, real = Object.keys(clips).filter(n => !clips[n][0].long && n !== 'marimba');
  const part = (title, about, buttons) => `<section><h2>${title}</h2><p>${about}</p><div class="row">${buttons.join('')}</div></section>`;
  $('who').hidden = true; $('words').hidden = false;
  $('words').innerHTML = part('Words', 'Each right letter is the next note, so a finished word is a small melody.', ['cow', 'milk', 'apple', 'rabbit'].map(w => button('word', w)))
    + part('Wood', 'Tunes on one real wooden bar.', Object.keys(WOOD).map(n => button('fx', n)))
    + part('Real sounds', 'Press again: a little different each time.', real.map(n => button('fx', n)))
    + part('8-bit', 'The computer sounds that stay.', Object.keys(SFX).map(n => button('fx', n)))
    + part('Music', 'All tunes come from the one of the island. A new tune waits for the end of the bar, only Zawba\'a and winning do not.', [...Object.keys(TUNES).map(n => button('tune', n)), button('tune', '', 'Stop')])
    + part('What happens in the music', 'In a puzzle: one more instrument for each solved round, calmer after 3 failed tries. When the masked man stops the time: silence, then his sign.',
      [...[2, 3, 4, 5].map(n => button('n', n, `puzzle with ${n}`)), button('do', 'calm', '3 failed tries'), button('do', 'freeze', 'stop the time'), button('do', 'hold', 'type from memory')])
    + part('Background', 'It goes on until you press Stop.', [...Object.keys(clips).filter(n => clips[n][0].long).map(n => button('air', n)), button('air', '', 'Stop')])
    + part('Voice', 'Start a background first: it gets softer under the voice and comes back.', ['a-start', 'gift', 'cow', 'cow-ar'].map(k => button('say', k)));
  $('words').onclick = ev => {
    const b = ev.target.closest('button'), {word, fx, air:name, say:key, tune:song, n, do:what} = b?.dataset || {}; if (!b) return;
    save.sound = true;   // only on this page, it is not stored
    if (word) [...word].forEach((_, i) => setTimeout(() => sfx('letter', i, word.length), i * 280));
    if (fx) sfx(fx); if (key) say(key); if (name !== undefined) background(name);
    if (song !== undefined) music(song); if (n) music('puzzle', +n);
    if (what === 'calm') calm(true); if (what === 'freeze') { freeze(); setTimeout(thaw, 3000); } if (what === 'hold') { hold(true); setTimeout(hold, 2000, false); }
  };
}

// All the pictures of the game. A sprite is a list of rows, one character = one pixel, see PAL.
// A row that ends with "|" is the left half: the right half is its mirror.
const PAL = {
  k:'#1b1426', w:'#ffffff',
  1:'#262336', 2:'#3b3850', 3:'#5d5a75', 4:'#8d8a9e', 5:'#c3c0cc',       // stone
  g:'#1d4d38', G:'#2f8a3b', l:'#7ccb4a',                                 // plants
  n:'#5a3420', N:'#9a6236', t:'#d29a5a', a:'#f3dc9c', A:'#d9b05c',       // wood, sand
  y:'#ffd433', Y:'#f0921a', r:'#e0383c', R:'#8a1530',                    // gold, fire, red
  B:'#1c2c5e', b:'#2f6fdc', c:'#86cdf5', C:'#1b9cc0', D:'#0e6286',       // blues
  p:'#f78fb3', P:'#d2558c', v:'#8c6bb1', V:'#573d80',
  e:'#c4e9fb', s:'#f6cda0', d:'#dc9f70', q:'#f2a585', h:'#2a1d20', H:'#54383a', i:'#dde2e8', I:'#a5aeba'};

const grid = (w, h) => Array.from({length:h}, () => Array(w).fill('.'));
const rows = src => (typeof src === 'string' ? src.trim().split(/\s+/) : src).map(r => r.endsWith('|') ? r.slice(0, -1) + [...r.slice(0, -1)].reverse().join('') : r);
// Paints rows on a grid. "." leaves what is under it.
function put(to, src, x = 0, y = 0, swap = {}) {
  rows(src).forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.' && to[y + j]?.[x + i]) to[y + j][x + i] = swap[c] || c; }));
  return to;
}
function paint(ctx, src, x = 0, y = 0) {
  rows(src).forEach((r, j) => [...r].forEach((c, i) => { if (PAL[c]) { ctx.fillStyle = PAL[c]; ctx.fillRect(x + i, y + j, 1, 1); } }));
}
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

// ---------- the two heroes: head 24x20, body 24x14 ----------
const HEAD = [`
.......kkkkkkkkkk.......
.....kkhhhhhhhhhhkk.....
....khhhhhhHHHHhhhhk....
...khhhhHHHhhhhhhhhhk...
..khhhhHhhhhhhhhhhhhhk..
..khhhhhhhhhhhhhhhhhhk..
.khhhhhhhhhhhhhhhhhhhhk.
.khhhhhhhhhhhhhhhhhhhhk.
.khhhhhhhhhhhhhhhhhhhhk.
.khhhhhhhhhhhhhhhhhhhhk.
.khhhhhshhhhhhhshhhhhhk.
.khhshhsshshhssshhshhhk.
.khhsssssssssssssssshhk.
kkkhssswksssssswksssskkk
ksdhssskksssssskksssddsk
ksdhssskkssddsskkssshdsk
ksdkssqssmssssmssqsskdsk
.kkkssssssmmmmsssssskkk.
....kdssssssssssssdk....
.....kkddddddddddkk.....`, `
.......kkkkkkkkkk.......
.....kkhhhhhhhhhhkk.....
....khhhhhhHHHHhhhhk....
...khhhhHHHhhhhhhhhhk...
..khhhHHhhhhhhhhhhhhhk..
..khhhhhhhhhhhhhhhhhhk..
.khhhhhhhhshhhhhhhhhhhk.
.khhhhhhhsssshhhhhhhhhk.
.khhhhhssssssshhhhhhhhk.
.khhhhsssssssssshhhhhhk.
.khhhssssssssssssshhhhk.
.khhsssssssssssssssshhk.
.khhsssssssssssssssshhk.
.kkhsskwksssssswkkssskk.
.ksdssskksssssskkssssdsk
.ksdssskkssddsskkssssdsk
.kkkssqssmssssmssqsskkk.
..y.ksssssmmmmssssssk.y.
..Y..kdssssssssssssdk.Y.
.....kkkddddddddkkk.....`];
const HAPPY = `
..kk........kk..
.k..k......k..k.
................
................
....mwwwwwwm....
.....mmmmmm.....`;
// The funny faces: eyes that pop out, a mouth down to the chest, rivers of tears
const POPEYE = `
..kkkk..
.kwwwwk.
kwwwwwwk
kwwwwwwk
kwwkkwwk
kwwkkwwk
kwwwwwwk
.kwwwwk.
..kkkk..`;
const JAW = `
ssssssssssssss
sskkkkkkkkkkss
skwwwwwwwwwwks
skRRRRRRRRRRks
skRRRRRRRRRRks
skRRRRRRRRRRks
skRRRRRRRRRRks
skRRrrrrrrRRks
kskrrqqqqrrksk
.kskkkkkkkksk.
..kddddddddk..
...kkkkkkkk...`;
const LAUGH = `
..kk........kk..
....kk....kk....
..kk........kk..
................
................
.kkkkkkkkkkkkkk.
.kwwwwwwwwwwwwk.
.kRRRRRRRRRRRRk.
.kRRRRRRRRRRRRk.
..kRRrrrrrrRRk..
...kRrqqqqrRk...
....kkkkkkkk....`;
const WAIL = `
.kkk........kkk.
....kk....kk....
.kkkk......kkkk.
................
.....kkkkkk.....
....kRRRRRRk....
...kRRRRRRRRk...
...kRRrrrrRRk...
...krrkkkkrrk...
....kk....kk....`;
// A river of tears, h rows long. It flows when f changes.
const river = (h, f, w = 4) => Array.from({length:h}, (_, y) => 'b' + Array.from({length:w - 2}, (_, x) => (y + x * 3 + 6 - f * 3) % 6 < 2 ? 'w' : 'c').join('') + 'b');
const GLASSES = `
......XXXX....XXXX......
....XX....XXXX....XX....
.....X....X..X....X.....
.....X....X..X....X.....
......XXXX....XXXX......`;
const BRAID = `
.kkk..
khhHk.
khHhhk
.khhhk
khhHhk
khHhk.
.khhhk
khhHhk
khHhk.
.kPpPk
.kpPpk
khhHhk
khhhk.
.khhk.
..kk..`;
const SHOES = c => [`......k${c}${c}${c}kkkk${c}${c}${c}k......`, '......kkkkk..kkkkk......'];
const APRON = `
.......kbwwsswwbk.......
.....kbrwwbbbbwwrbk.....
....kbbrbbbwbbbbrbbk....
....kbbrbbbbbbbbrbbk....
....kbbrbbbwbbbbrbbk....
....kbbkbbbbbbbbkbbk....
....kbbkbbbwbbbbkbbk....
....kwwkbbbbbbbbkwwk....
....kssbbbbwbbbbbssk....
.....kkbbbbbbbbbbkk.....
......kkkkkkkkkkkk......
.......kBBBkkBBBk.......`;
const BAG = ['..kkk..............kkk..', ...Array(6).fill('.krrk..............krrk.'), '.kyrk..............kryk.', '..kkk..............kkk..'];
const swap = (src, m) => rows(src).map(r => [...r].map(c => m[c] || c).join(''));
const OUTFITS = [[
  {name:'بَدْلَةُ الرِّيَاضَةِ', arm:'c', body:[...rows(`
.......kBBBBBBBBk.......
.....kcwBBwBBwBBwck.....
....kccwBBwIIwBBwcck....
....kccwBBBIBBBBwcck....
....kccwBBBIBGlGwcck....
....kcckwBBIBBBwkcck....
....kcckwBBIBBBwkcck....
....ksskwBBIBBBwkssk....
.....kkkBBBBBBBBkkk.....
.......kwBBBBBBwk.......
.......kwBBkkBBwk.......
.......kwBBkkBBwk.......`), ...SHOES('w')]},
  {name:'مِئْزَرُ الْمَدْرَسَةِ', arm:'b', bag:{}, body:[...rows(APRON), ...SHOES('n')]},
  {name:'أَنِيقٌ', arm:'w', body:[...rows(`
.......kwwwsswwwk.......
.....kwwwrrkkrrwwwk.....
....kwwwwrrwwrrwwwwk....
....kwwiwwwkwwwwiwwk....
....kwwiwwwwwwwwiwwk....
....kwwkwwwkwwwwkwwk....
....kwwkwwwwwwwwkwwk....
....ksskNNNyyNNNkssk....
.....kkk22222222kkk.....
.......k22222222k.......
.......k222kk222k.......
.......k222kk222k.......`), ...SHOES('n')]}], [
  {name:'بَدْلَةُ الرِّيَاضَةِ', arm:'i', body:[...rows(`
.......kiiIIIIiik.......
.....kiiiiiIIiiiiik.....
....kiiIiiiIIiiiIiik....
....kiiIiiiIIBBiIiik....
....kiiIiiiIIBrBIiik....
....kiikiiiiiBBikiik....
....kiikiiiiiiiikiik....
....ksskiiiiiiiikssk....
.....kkkIIIIIIIIkkk.....
.......k11111111k.......
.......k111kk111k.......
.......k111kk111k.......`), ...SHOES('w')]},
  {name:'مِئْزَرُ الْمَدْرَسَةِ', arm:'p', bag:{r:'v'}, body:[...swap(APRON, {b:'p', r:'v', B:'2'}), ...SHOES('w')]},
  {name:'كَارَاكُو الْعِيدِ', arm:'R', body:`
.......kyyssssyyk.......
.....kRRRyssssyRRRk.....
....kRRRRRyssyRRRRRk....
....kRyRRyRyyRyRRyRk....
....kRRRyRRyyRRyRRRk....
....kRRkRyRyyRyRkRRk....
....kyykRRyyyyRRkyyk....
....ksskyRyRRyRykssk....
.....kkaaAaaaaAaakk.....
......kaaAaaaaAaak......
.....kaaAaaaaaaAaak.....
.....kaaAaaaaaaAaak.....
....kyyyyyyyyyyyyyyk....
....kkkkkkkkkkkkkkkk....`}]];
const PEACE = `
ksk..ksk
.ksk.ksk
.kskksk.
..kssssk
.kdssssk
..kssdk.
..kSSSk.
..kSSSSk
...kSSSS
....kSSS`;
const HAND = `
..k.k...
.kskskk.
kskssssk
ksssssdk
.kssssk.
..kSSSk.
..kSSSk.
..kSSSSk
...kSSSS
....kSSS`;
const SHOULDER = `
kSSSSkkkkkk
.kSSSSSSSSS
..kSSSSSSSS
...kkSSSSSS
.....kkkkkk`;
const mirror = src => rows(src).map(r => [...r].reverse().join(''));
const HERO_W = 40, HERO_H = 38;
// One picture of a hero. pose: idle, down (breathes out), blink, cheer, jump, five (the hand to the other hero is up), left and right (that foot is up),
// shock, laugh and tears (laugh2 and tears2 are their second frames)
function hero(who, outfit, glasses, pose) {
  const o = OUTFITS[who][outfit], five = pose === 'five', cheer = pose === 'cheer' || pose === 'jump' || five, to = grid(HERO_W, HERO_H);
  const X = 8, y = pose === 'jump' ? 1 : 4, head = y + (pose === 'down' || pose === 'laugh2' ? 1 : 0), body = rows(o.body);
  const wipe = (old = 'kwRsqd') => { for (let j = 13; j < 18; j++) for (let i = 5; i < 19; i++) if (old.includes(to[head + j][X + i])) to[head + j][X + i] = 's'; };
  if (pose === 'left' || pose === 'right') for (const j of [11, 12, 13]) {
    const up = body[j + 1] || '.'.repeat(24);
    body[j] = pose === 'left' ? up.slice(0, 12) + body[j].slice(12) : body[j].slice(0, 12) + up.slice(12);
  }
  if (o.bag) put(to, BAG, X, y + 21, o.bag);
  put(to, cheer ? body.map((r, j) => {
    if (j < 1 || j > 8) return r;
    const cut = who ? r.slice(0, 17) + '.'.repeat(7) : r;   // the hero keeps one arm down
    return (five && who ? r.slice(0, 8) : '.'.repeat(7) + (r[7] === '.' ? '.' : 'k')) + cut.slice(8, 16) + (who ? (r[16] === '.' ? '.' : 'k') : r[16]) + cut.slice(17);
  }) : body, X, y + 20);
  put(to, HEAD[who], X, head, {m:'R'});
  if (cheer) { wipe('kwmsqd'); put(to, HAPPY, X + 4, head + 13, {m:'R'}); put(to, ['qq........qq'], X + 6, head + 16); }
  if (pose === 'blink') put(to, ['ss......ss', 'ss......ss', 'kk......kk'], X + 7, head + 13);
  if (pose === 'blink' && who) put(to, ['s..........s'], X + 6, head + 13);
  if (pose === 'shock') { wipe(); put(to, JAW, X + 5, head + 16); put(to, POPEYE, X + 4, head + 6); put(to, POPEYE, X + 12, head + 6); }
  if (pose.startsWith('laugh')) { wipe(); put(to, LAUGH, X + 4, head + 13); put(to, ['b..................b', '.b................b.'], X + 2, head + (pose === 'laugh' ? 11 : 9)); }
  if (pose.startsWith('tears')) { wipe(); put(to, WAIL, X + 4, head + 13); }
  if (glasses) put(to, GLASSES, X, pose === 'shock' ? 0 : head + 12, {X:who ? 'P' : 'k'});   // a shock throws them up
  if (cheer) {
    const arm = {S:o.arm};
    if (!five || !who) { put(to, SHOULDER, 5, y + 20, arm); put(to, who || five ? HAND : PEACE, 1, y + 11, arm); }
    if (who) { put(to, mirror(SHOULDER), HERO_W - 16, y + 20, arm); put(to, mirror(HAND), HERO_W - 9, y + 11, arm); }
  }
  if (who) put(to, BRAID, X + 18, head + 16);
  if (pose.startsWith('tears')) for (const i of [4, 16]) { put(to, river(18, +(pose === 'tears2')), X + i, head + 16); put(to, ['.bwccwb.', 'bccwwccb'], X + i - 2, head + 32); }
  return to.map(r => r.join(''));
}

// ---------- island: places ----------
const FLAME = [`
...r....
..rr....
..rYr...
.rYYr.r.
.rYyYrr.
rYyyyYr.
rYywyYYr
rYywwyYr
.rYyyYr.
..kkkk..`, `
....r...
...rr.r.
.r.rYr..
.rrYYr..
.rYyYYr.
rYyyyYr.
rYyywyYr
rYywwyYr
.rYyyYr.
..kkkk..`];
const TORCH = f => [...rows(FLAME[f]), '..kNNk..', '..kNNk..', '..kNNk..', '...kk...'];
const TOWER = `
..............k|
.............kr|
............krr|
...........krrr|
..........krrrr|
.........krrrrr|
........krrrrrr|
.......kkkkkkkk|
.........kyyyyy|
.........kyyyww|
.........kyyyww|
.........kyyyyy|
.......kkkkkkkk|
.......k5555555|
.......kkkkkkkk|
........k444444|
........k444344|
........k333333|
........k4kkkkk|
........k4kwwww|
........k4kwwwr|
........k4kwwrr|
........k4kwwrw|
........k3kwwrr|
........k4kwwrw|
........k4kwwww|
........k4kkkkk|
.......k4444344|
.......k4444344|
.......k3333333|
.......k4434444|
.......k4434444|
......k33333333|
......k44444344|
......k4444kkkk|
......k333knnnn|
......k444knNNN|
......k444knNNN|
......k333knNNN|
.....gk444knNNN|
....gGk444knNNN|
....GlGg33knNNN|
...gGGlGgkkkkkk|`;
const TEMPLE = `
......................kkkkkk|
......................k55555|
......................k44444|
..................kkkkkkkkkk|
..................k555555555|
..................k444444444|
..................k444444444|
..................k444444444|
..................k444444444|
..................k444444444|
..................k444444444|
..................k444444444|
..............kkkkkkkkkkkkkk|
..............k5555555555555|
..............k444rr444bb444|
..............k333rr333bb333|
..........kkkkkkkkkkkkkkkkkk|
..........k55555555555555555|
..........k33333333333333333|
..........kkkkkkkkkkkkkkkkkk|
...........k543k111k543knnnn|
...........k543k111k543knNNN|
...........k543k111k543knNNN|
...........k543k111k543knNNN|
...........k543k111k543knNNN|
...........k543k111k543knNNN|
...........k543k111k543knNNy|
...........k543k111k543knNNN|
...........k543k111k543knNNN|
...........k543k111k543knNNN|
.........kkkkkkkkkkkkkkkkkkk|
.........k555555555555555555|
.........k333333333333333333|
.......kkkkkkkkkkkkkkkkkkkkk|
.....g.k55555555555555555555|
....gGgk33333333333333333333|
...gGlGgkkkkkkkkkkkkkkkkkkkk|`;
const ABC = `
bbbbb.rrrr..yyyyy
bb.bb.rr.rr.yy...
bbbbb.rrrr..yy...
bb.bb.rr.rr.yy...
bb.bb.rrrr..yyyyy`;
const VINE = `
gGGg.gGg
.GlG.GlG
..Gg..G.
..lG..Gg
..G...l.
..Gg..G.
...l....
...G....`;
const POND = `
..................kkkkkkkkkkkk|
.............kkkkk555545555555|
..........kkk5554kkkkkkkkkkkkk|
........kk5554kkkDDDDDDDDDDDDD|
......kk554kkkDDDDCCCCCCCCCCCC|
.....k554kkDDDCCCCCCCCCCCCCCCC|
....k554kDDCCCCCCCcccCCCCCCCCC|
....k54kDCCCCCCCCCCCCCCCCCCCCC|
...k554kDCCCCCCCCCCCCCCCcccCCC|
...k554kDCCCCCCCCCCCCCCCCCCCCC|
....k54kDCCCCcccCCCCCCCCCCCCCC|
....k554kDCCCCCCCCCCCCCCCCCCCC|
....k5554kkCCCCCCCCCCCcccCCCCC|
....k455554kkkCCCCCCCCCCCCCCCC|
.....k445555444kkkCCCCCCCCCCCC|
......kk4445555554kkkkkkkkkkkk|
........kk44443555555545555555|
..........kkk34444444434444444|
.............kkkkk333333333333|
..................kkkkkkkkkkkk|`;
const WORKSHOP = `
............kkkkkkkk|
.........kkk55555555|
.......kk55544444444|
.....kk5544443444444|
....k554444kkkkkkkkk|
...k55443kk111111111|
..k5544kk11111111111|
..k543k1111111111111|
.k5544k1111111111111|
.k5544k1111111111111|
.k3333k1111111111111|
.k5444k1111111111111|
.k5444k1111111111111|
.k5444k1111111111111|
.k3333k1111111111111|
.k5444k1111111111111|
.k5444k1111111111111|
.k5444k1111111111111|
.k3333k1111111111111|
.k5444k1111111111111|
.k5444k1111111111111|
.k5444k1111111111111|
.k3333k1111111111111|
.k5444k1111111111111|
.k5444k1111111111111|
.k5444k1111111111111|
kkkkkkkkkkkkkkkkkkkk|
k5555555555555555555|
kkkkkkkkkkkkkkkkkkkk|`;
const FRIEND = `
.........ky|
.........kk|
..........k|
...kkkkkkkk|
..kvvvvvvvv|
.kvvwwwvvvv|
.kvvwkwvvvv|
kkvvwwwvvvv|
VkvvvvvvvvV|
VkvvvvvYYYY|
kkVvvvvvvvv|
.kkkkkkkkkk|
...kvvvvvvv|
.kkkvvvyyyy|
.kvkvvvvvvv|
.kkkVVVVVVV|
...kkkkkkkk|
....kVVk...|
....kkkk...|`;
const GEAR = `
..kyk..
kkyyykk
kyykyyk
yyk.kyy
kyykyyk
kkyyykk
..kyk..`;
const CUBE = `
.....kkkkkkkkkkkkkkkkk
....kwwwwkwwwwkwwwwkkk
...kwwwwkwwwwkwwwwkbbk
..kkkkkkkkkkkkkkkkbbbk
.kwwwwkwwwwkwwwwkkbbkk
kkkkkkkkkkkkkkkkbkkkbk
krrrrkyyyykrrrrkbbkbbk
krrrrkyyyykrrrrkbbkbbk
krrrrkyyyykrrrrkbkkbkk
kkkkkkkkkkkkkkkkkbkkbk
kGGGGkrrrrkbbbbkbbkbbk
kGGGGkrrrrkbbbbkbbkbbk
kGGGGkrrrrkbbbbkbkkbkk
kkkkkkkkkkkkkkkkkbkkk.
krrrrkYYYYkGGGGkbbkk..
krrrrkYYYYkGGGGkbkk...
krrrrkYYYYkGGGGkkk....
kkkkkkkkkkkkkkkkk.....`;

// ---------- island: gifts ----------
const PALM = `
.......kkkkk....kkkkkk......
.....kkGGllGkkkkGGllllkk....
....kGGllGGGGkkGGGGGGllGk...
...kGllGGkkGGGGGGkkkGGGlGk..
..kGlGGkkkkGGGGGGGGkkkGGlGk.
..kGGkkGGGGGNNNNGGGGGkkkGGk.
.kGGkkGllGGkNNNNkGGllGk.kGk.
.kGk.kGlGkkktNntkkkGGlGk.kk.
.kk.kGlGk..kktNk..kkGGlk....
....kGGk....ktNk...kkGlGk...
....kGk.....ktNk.....kGGk...
....kk.....kktNk......kGk...
...........ktNnk......kk....
...........ktNk.............
...........ktNk.............
..........kttNk.............
..........ktNnk.............
..........ktNk..............
.........kttNk..............
.........ktNnk..............
.........ktNk...............
.........ktNk...............
........kttNk...............
........ktNnk...............
.......gktNNkg..............
......gGgttNgGg.............
.....gGlGGgGGlGg............`;
const BOAT = `
.............k..............
............kNk.............
............kNkk............
..........kkkNkwk...........
.........kykkNkwwk..........
........kyykkNkwwwk.........
.......kyyykkNkwwwwk........
......kyyyykkNkwwwwwk.......
.....kyyyyykkNkwwwwwwk......
....kyyyyyykkNkwwwwwwwk.....
...kyyyyyyykkNkwwwwwwwwk....
..kyyyyyyyykkNkwwwwwwwwwk...
..kkkkkkkkkkkNkkkkkkkkkkk...
............kNk.............
kkkkkkkkkkkkkkkkkkkkkkkkkkk.
krrrrrrrrrrrrrrrrrrrrrrrrrk.
.krrrrrrrrrrrrrrrrrrrrrrrk..
..kwwwwwwwwwwwwwwwwwwwwwk...
...kRRRRRRRRRRRRRRRRRRRk....
....kkkkkkkkkkkkkkkkkkk.....`;
const DOG = `
..kkk......kkk......
.kNNkkkkkkkkNNk.....
.kNNktttttttkNNk....
.kNktttttttttkNk....
.kNktwkttttwktkk.kk.
..kktkkttttkktk.ktk.
...kttttkktttk.kttk.
...ktwwwkkwwwk.ktk..
...kkwwwrrwwkkkttk..
....kkkwrrwkttttk...
....krrrrrrrttttk...
....kttyyttttttNk...
....kttttttttttNk...
....kwtkkttkkwtNk...
....kwtk.kk.kwtk....
....kkkk....kkkk....`;
const TENT = `
...............kk|
..............kYY|
.............kYYY|
............kYYYk|
...........kYYYkn|
..........kYYYknn|
.........kYYYYk11|
........kYYYYk111|
.......kYYYYk1111|
......kYYYYYk1111|
.....kYYYYYk11111|
....kYYYYYk111111|
...kYYYYYYk111111|
..kYYYYYYk1111111|
.krrrrrrrk1111111|
kkkkkkkkkkkkkkkkk|`;
const TURTLE = `
.......kkkkkkk..........
.....kkGGkGGGkkk........
....kGGGkgkGGGGGk..kkkk.
...kGGGkgggkGGkGGkkllllk
..kGkkkGggGkkkgkGkllkwlk
..kkgggkkkkkgggkkkllkklk
.kGkggGkGGGkGggkGGkllllk
.kkkkkkkkkkkkkkkkkkllkk.
..klllkAAAAAAAklllkkk...
..klllkkkkkkkkklllk.....
..kkkkk.......kkkkk.....`;
const BALLOON = `
........kkkk|
......kkrryy|
.....krrryyy|
....krrryyyy|
...krrrryyyy|
...krrryyyyb|
..krrrryyybb|
..krrrryyybb|
..krrrryyybb|
..krrrryyybb|
..krrrryyybb|
...krrrryybb|
...krrrryybb|
....krrryyyb|
.....krrryyb|
......krrryy|
.......krryy|
........kkkk|
........k..k|
.........k.k|
........kkkk|
........kNtN|
........knNn|
........kkkk|`;
const DOLPHIN = `
..........kkk...............
.........kbbk...............
........kbbk................
.....kkkbbbkkkk.............
...kkccbbbbbbbbkk...........
..kbbbbbbbbbbbbbbk..........
.kbbkwbbbbbbbbbbbbk.........
kbbbkkbbbbbbbbbbbbbk........
kkkbbbbbbbwwwbbbbbbbk.......
kwwkkkkwwwwwwwkbbbbbk....kk.
.kkkwwwwwwwwwkbkkbbbbk.kkbk.
....kkkkkwwwkbbk.kbbbbkbbbk.
.........kkkkbk...kbbbbbbk..
............kk.....kkbbbk...
.....................kbbbk..
......................kkbbk.
........................kkk.`;
const CHEST = `
.....kkkkkkkkk|
...kkttttttttt|
..kttNNNNNNNNN|
.ktNNNNNNNNNNN|
.kYYYYYYYYYYYY|
.k111111111111|
.k11yy1yyy1yyy|
.kyyywyyywyyyy|
kkyyyyyyyrryyy|
kYYYYYYYYYYYYY|
ktNNNNNNNNkkkk|
ktNNNNNNNNkyyy|
knnnnnnnnnkykk|
ktNNNNNNNNkyyk|
ktNNNNNNNNkkkk|
kYYYYYYYYYYYYY|
kkkkkkkkkkkkkk|`;
const CASTLE = `
...k...............k|
...krr............kr|
...krrrr.........krr|
...krr..........krrr|
...k............kkkk|
.kkkkkk..........k55|
.k5k5k5k.........k55|
.k55555k.........k4y|
.k44444k.......kk4yy|
..kkkkk....k5k5kk4yy|
..k555k....k5555k444|
..k4k4k.k5kk5k5kkkkk|
..k4k4k5k5555555k555|
..k444kk5555555kk555|
..k444k44444444k4444|
..k555k55555555k5kkk|
..k444k44bb44bbk4knn|
..k444k44bb44bbkkNNN|
..k555k55555555kkNNN|
..k444k44444444kkNNN|
..k444k44444444kkNNN|
.kkkkkkkkkkkkkkkkkkk|
gGgGkgGGgGgkGgGGgGgG|`;

// ---------- things in the games and on the buttons ----------
const STAR = `
..........k|
.........ky|
.........ky|
........kyy|
........kyy|
kkkkkkkkyyy|
kyyyyyyyyyy|
.kyywyyyyyy|
..kyywyykyy|
...kyyyykyy|
....kyyykyy|
....kyyyyyy|
...kyyyyyyy|
...kyyyyyYY|
..kyyyyYYkk|
..kyyYYkk..|
.kYYkkk....|
.kkk.......|`;
const MINI = `
...y...
...y...
yyyyyyy
.yyyyy.
..yyy..
.yy.yy.
.y...y.`;
const LOCK = `
..kkkkk..
.kk...kk.
.k.....k.
kkkkkkkkk
kYYYYYYYk
kYYkkkYYk
kYYYkYYYk
kYYYYYYYk
kkkkkkkkk`;
const ROBOT = `
..............ky|
.............kyy|
............kyyy|
...........kyyyy|
..........kyyyyy|
..........kkkkkk|
................|
........kkkkkkkk|
...kkkkkvvvvvvvv|
...k11kvvvvvvvvv|
...k33kvwwwwvvvv|
...k11kvwkkwvvvv|
...k33kvwkkwvvvv|
...k11kvwwwwvvvv|
...k33kvvvvvvvvv|
...k11kvvvvvvvvv|
...k33kvvvvvvvvv|
...k11kvvvYYYYYY|
...k33kvvvvvvvvv|
...k11kvvvvvvvvv|
...k33kVvvvvvkrr|
...k11kVvvvvkrrr|
...k33kVvvvvkrrr|
...k11kVVvvvvkrr|
...k33kVVVVVVVkk|
...kkkkkVVVVVVVV|
........kkkkkkkk|
................|
................|
................|
................|
................|`;
const ROCK = `
.........kkkkkk.........
......kkk555554kk.......
.....k5555555444kk......
....k55555544444kkk.....
...k5555554444443k3k....
..k555k554444444433kk...
..k5554k44444k444333k...
.k55544kk4444kk443333k..
.k5544444k444k34443333k.
k55444444kk44k334433333k
k54444444444kk3334333k3k
k4444444444443333333kk3k
k4443444444433333k333k3k
kk333344444333333kk3333k
.kk3333333333333333kkkk.
..kkkkkkkkkkkkkkkkkk....`;
const BATTERY = `
.....kkk|
....k555|
.kkkkkkk|
.kllllll|
.klGGGGG|
.klGGGww|
.klGGGww|
.klGwwww|
.klGwwww|
.klGGGww|
.klGGGww|
.klGGGGG|
.k222222|
.k322222|
.k322222|
.k322222|
.k322222|
.k111111|
.kkkkkkk|`;
const EGG = `
..........kkk|
........kkwww|
.......kwwwww|
......kwwwwww|
.....kwwwwwww|
....kwwwwwwww|
....kwwwwwwww|
...kwwwwwwwww|
...kwwppwwwww|
..kwwppppwwww|
..kwwppppwwww|
..kwwwppwwwcc|
.kwwwwwwwwccc|
.kwwwwwwwwccc|
.kwwwwwwwwwcc|
.kwwwwwwwwwww|
.kiwwyywwwwww|
.kiwyyyywwwww|
.kiwyyyywwwpp|
.kiiwyywwwppp|
..kiiwwwwwppp|
..kiiiwwwwwpp|
...kiiiiwwwww|
....kiiiiiiii|
.....kkiiiiii|
.......kkkkkk|`;
const CHICK = `
..........kkk|
........kkyyy|
.......kyyyyy|
......kyyyyyy|
......kyyyyyy|
.....kyyywkyy|
.....kyyykkyy|
.....kyyykkyY|
.....kyyyyyYY|
.....kyyyyyyY|
...kkkyyyyyyy|
..kYYyyyyyyyy|
..kYYYyyyyyyy|
...kYYyyyyyyy|
.kkkkyyyyyyyy|
.kwkwkyykyyky|
.kwwwwkkwkkwk|
.kiwwwwwwwwww|
.kiiwwwwwwwww|
..kiiiwwwwwww|
...kiiiiiiiii|
....kkkkkkkkk|`;
const HOG = `
.......k..k..k..k...........
.....k.kk.kk.kk.kk.k........
.....kkNkkNkkNkkNkkkk.......
...kkkNNkNNkNNkNNkNNkk......
....kNnNNnNNnNNnNNnNNkk.....
..kkNNkNNkNNkNNkNNkNNNkk....
...kNnNNnNNnNNnNNnNNkttkkk..
.kkNNkNNkNNkNNkNNkNNktttttk.
..kNnNNnNNnNNnNNnNNkttwkttkk
.kkNkNNkNNkNNkNNkNNkttkkttkk
..kNNnNNnNNnNNnNNnNkttttttk.
.kkNNkNNkNNkNNkNNkNNkttmmk..
..kknNNnNNnNNnNNnNNNkkkk....
....kkkkkkkkkkkkkkkkk.......
.....ktk.ktk...ktk.ktk......
.....kkk.kkk...kkk.kkk......`.replaceAll('m', 'r');
const ARROW = `
.......k|
......kk|
.....kkk|
....kkkk|
...kkkkk|
..kkkkkk|
.kkkkkkk|
.....kkk|
.....kkk|
.....kkk|
.....kkk|
.....kkk|
.....kkk|
.....kkk|
.....kkk|
........|`;
const BEND = `
.........k......
.........kk.....
.........kkk....
...kkkkkkkkkk...
..kkkkkkkkkkkk..
.kkkkkkkkkkkkkk.
.kkkkkkkkkkkkk..
.kkkkkkkkkkkk...
.kkkk....kkk....
.kkkk....kk.....
.kkkk....k......
.kkkk...........
.kkkk...........
.kkkk...........
.kkkk...........
................`;
const GEM = `
..kkkkkk..
.kwceecck.
kwceeccbbk
kkkkkkkkkk
.kccccbbk.
..kccbbk..
...kcbk...
....kk....`;
const FULL = `
kkkkk....kkkkk
kkkkk....kkkkk
kk..........kk
kk..........kk
kk..........kk
..............
..............
..............
..............
kk..........kk
kk..........kk
kk..........kk
kkkkk....kkkkk
kkkkk....kkkkk`;
const HANGER = `
.......kkk......
......kk.kk.....
.........kk.....
........kk......
.......kk.......
..kkkkkbbkkkkk..
.kbbbbbbbbbbbbk.
kbbbbbkwwkbbbbbk
kbbkbbbkkbbbkbbk
kbbkbbbbbbbbkbbk
.kkkbbbbbbbbkkk.
...kbbbbbbbbk...
...kbbbbbbbbk...
...kbbbbbbbbk...
...kcccccccck...
...kkkkkkkkkk...`;
const SPEAKER = `
.......kk.......
......kkk....k..
.....kkkk.k...k.
kkkkkkkkk..k..k.
kkkkkkkkk..k...k
kkkkkkkkk..k...k
kkkkkkkkk..k...k
kkkkkkkkk..k...k
kkkkkkkkk..k..k.
.....kkkk.k...k.
......kkk....k..
.......kk.......`;
const MUTE = `
.......kk.......
......kkk.......
.....kkkk.r...rr
kkkkkkkkk.rr.rr.
kkkkkkkkk..rrr..
kkkkkkkkk...r...
kkkkkkkkk..rrr..
kkkkkkkkk.rr.rr.
kkkkkkkkk.r...rr
.....kkkk.......
......kkk.......
.......kk.......`;
const SPECS = c => `
..XXXX....XXXX..
.X....X..X....X.
XX....XXXX....XX
.X....X..X....X.
.X....X..X....X.
..XXXX....XXXX..`.replaceAll('X', c);
const FLAME2 = [`
..k..
.kYk.
kYyk.
kyyYk
kyyyk
.kkk.`, `
..k..
.kYk.
.kyYk
kYyyk
kyyyk
.kkk.`];
const BOARD = `
kkkkkkkkkkkkkkkkkkkkkkkk
kIIIIIIIIIIIIIIIIIIIIIIk
kIwwIwwIwwIwwIwwIwwIwwIk
kIiiIiiIiiIiiIiiIiiIiiIk
kIIIIIIIIIIIIIIIIIIIIIIk
kIwwIwwIwwIwwIwwIwwIwwIk
kIiiIiiIiiIiiIiiIiiIiiIk
kIIIIIIIIIIIIIIIIIIIIIIk
kIwwIwwwwwwwwwwwwwwIwwIk
kIIIIIIIIIIIIIIIIIIIIIIk
kkkkkkkkkkkkkkkkkkkkkkkk`;
const GIFTBOX = `
......kkkk..|
.....kyyyyk.|
....kyykkyyk|
....kyyk.kyy|
.....kyykkyy|
......kkyyyy|
.kkkkkkkkkkk|
.kpppppppkyy|
.krrrrrrrkyy|
.krrrrrrrkyy|
.kkkkkkkkkkk|
..krrrrrrkyy|
..krrrrrrkyy|
..krrrrrrkyy|
..krrrrrrkyy|
..kyyyyyyyyy|
..kyyyyyyyyy|
..krrrrrrkyy|
..krrrrrrkyy|
..kRRRRRRkYY|
..kRRRRRRkYY|
..kkkkkkkkkk|`;

// ---------- our land ----------
const LOG = `
..kkkkkkkkkkkkkkkkkkkkkkk.
.kaakNNNNNNNNNNNNNNNNNNNNk
kattakNNtttNNNNNNttttNNNNk
katntakNNNNNNNNNNNNNNNNNNk
kattakNNNNNnnnNNNNNNNnnNNk
.kaakNNNNNNNNNNNNNNNNNNNNk
.kkkknnnnnnnnnnnnnnnnnnnnk
....kkkkkkkkkkkkkkkkkkkkk.`;
const PEBBLE = `
....kkkkkk....
..kk555555kk..
.k5555444444k.
.k5544444443k.
k554444444433k
k544444444333k
k444444433333k
.k4443333333k.
..kkkkkkkkkk..`;
const MOUSE = `
.....kkkk.....
...kkwwkwkk...
..kwwwwkwwwk..
.kwwwwkkkwwwk.
.kwwwwkykwwwk.
.kwwwwkkkwwwk.
.kkkkkkkkkkkk.
.kwwwwwwwwwwk.
.kwwwwwwwwwwk.
.kwwwwwwwwwwk.
.kiwwwwwwwwik.
..kiiwwwwiik..
...kkiiiikk...
.....kkkk.....`;
// A fire, n = 1 to 6, three frames. Four tongues of flame inside each other.
function blaze(n, f) {
  const w = 10 + n * 6, h = 10 + n * 8;
  return Array.from({length:h}, (_, y) => Array.from({length:w}, (_, x) => {
    const up = 1 - (y + 1) / h, lean = Math.sin(y * .45 + f * 2.1) * up * w * .13, jag = 1 + .14 * Math.sin(x * 1.3 + f * 2.1 + y * .5);
    const wide = k => { const v = up / k; return v < 1 ? w / 2 * k * Math.min(1, (1 - v) ** .75 * (.72 + 1.1 * v)) * jag : 0; }, d = Math.abs(x + .5 - w / 2 - lean);
    return d < wide(.34) ? 'w' : d < wide(.58) ? 'y' : d < wide(.8) ? 'Y' : d < wide(1) ? 'r' : '.';
  }).join(''));
}

// ---------- the characters of the story ----------
// A cloud: discs [x, y, radius] melted together, with one edge around all of them, light on the top left, shade below
function puffs(w, h, discs, edge, fill, shade, light) {
  const d = (x, y) => Math.max(...discs.map(([a, b, r]) => r - Math.hypot(x - a, y - b)));
  return Array.from({length:h}, (_, y) => Array.from({length:w}, (_, x) =>
    d(x, y) < .2 ? '.' : d(x, y) < 1.1 ? edge : d(x + 2, y + 3) < 1 ? shade : d(x - 2, y - 2) < 1 ? light : fill).join(''));
}
// Zawba'a, the storm cloud. Faces are 24 wide.
const ZFACE = {
  grumpy:`
.kk..................kk.
.kkkkk............kkkkk.
...kkkkkk......kkkkkk...
...kwwkkkkk..kkkkkwwk...
...kwwwwkkk..kkkwwwwk...
...kwwwkkwk..kwkkwwwk...
....kwwkkk....kkkwwk....
.....kkkk......kkkk.....
........................
......kkkkkkkkkkkk......
....kkwwkwwkkwwkwwkk....
...kkwwwkwwkkwwkwwwkk...
...kkkkkkkkkkkkkkkkkk...
...kwwwwkwwkkwwkwwwwk...
....kkkkkkkkkkkkkkkk....`,
  boast:`
...............kkkkk....
..............kk...kk...
..kkkkkkk...............
...............kkkkkk...
...kkkkkk.....kwwwwwwk..
...kkkkkk.....kwwkkwwk..
...kwwkwk.....kwwkkwwk..
....kkkk.......kkkkkk...
.k....................k.
.kkkkkkkkkkkkkkkkkkkkkk.
..kwwkwwwkwwwkwwwkyyk...
..kwwkwwwkwwwkwwwkyyk...
...kkkkkkkkkkkkkkkkk....
...kwkwwwkwwwkwwwkwk....
....kkwwwkwwwkwwwkk.....
......kkkkkkkkkkk.......`,
  shock:`
...kkkkkk......kkkkkk...
..kwwwwwwk....kwwwwwwk..
.kwwwwwwwwk..kwwwwwwwwk.
.kwwwwwwwwk..kwwwwwwwwk.
.kwwwkkwwwk..kwwwkkwwwk.
.kwwwkkwwwk..kwwwkkwwwk.
.kwwwwwwwwk..kwwwwwwwwk.
.kwwwwwwwwk..kwwwwwwwwk.
..kwwwwwwk....kwwwwwwk..
...kkkkkk......kkkkkk...
......kkkkkkkkkkkk......
.....kwwwwwwwwwwwwk.....
.....kRRRRRRRRRRRRk.....
.....kRRRRRRRRRRRRk.....
.....kRRRRRRRRRRRRk.....
.....kRRRRRRRRRRRRk.....
.....kRRRrrrrrrRRRk.....
.....kRRrrqqqqrrRRk.....
......kRrrrrrrrrRk......
.......kkkkkkkkkk.......`,
  cry:`
......kk........kk......
....kkk..........kkk....
..kkk..............kkk..
..kkk..............kkk..
.....kkk........kkk.....
..kkkkk..........kkkkk..
........................
........kkkkkkkk........
......kkRRRRRRRRkk......
.....kRRRRRRRRRRRRk.....
.....kRRRRRRRRRRRRk.....
.....kRRRrrrrrrRRRk.....
.....kRrrkkkkkkrrRk.....
.....kkkk......kkkk.....`,
  suck:`
..kkk..............kkk..
...kkkk..........kkkk...
.....kkkk......kkkk.....
...kkkk..........kkkk...
..kkk..............kkk..
......kkkkkkkkkkkk......
....kkkRRRRRRRRRRkkk....
...kkRRRRRRRRRRRRRRkk...
...kRRRRkkkkkkkkRRRRk...
..kkRRRkkkkkkkkkkRRRkk..
..kRRRkkkkkkkkkkkkRRRk..
..kRRRkkkkkkkkkkkkRRRk..
..kRRRkkkkkkkkkkkkRRRk..
..kkRRRkkkkkkkkkkRRRkk..
...kRRRRkkkkkkkkRRRRk...
...kkRRRRRRRRRRRRRRkk...
....kkkRRRRRRRRRRkkk....
......kkkkkkkkkkkk......`,
  dizzy:`
..kk...kk......kk...kk..
...kk.kk........kk.kk...
....kkk..........kkk....
...kk.kk........kk.kk...
..kk...kk......kk...kk..
........................
....kkkkkkkkkkkkkkkk....
...kwwkwwkwwwwkwwkwwk...
...kkkkkkkkkkkkkkkkkk...
..........krrqqrk.......
..........krrqqrk.......
..........krrqqrk.......
...........kkkkk........`};
// The wind puzzle: he looks away (only his hair), or his head is on the way: half a face
ZFACE.away = Array(11).fill('.'.repeat(24)).concat(['.........kk.k...........', '........k..kk...........', '........k...............', '.........kkk............']);
ZFACE.side = rows(ZFACE.grumpy).map(r => r.slice(9) + '.'.repeat(9));
// mood: a key of ZFACE. f turns the whirlwind and lets the tears flow. fat: 0 to 5, how many words are in his belly.
function zawbaa(mood, f = 0, fat = 0) {
  const o = 2 * fat, to = grid(52 + 2 * o, 50 + o), fist = disc(10, 'k', 'Y', 'r', 'y');
  for (let y = 22; y < 45; y++) {
    const half = 14.5 - (y - 22) * .56 + fat * (45 - y) / 23, x0 = 21.5 + Math.sin(y * .42 + f * 2.1) * (y - 22) * .16;
    for (let x = -o; x < 44 + o; x++) { const d = Math.abs(x - x0); if (d < half + 1) to[y + 4 + o][x + 4 + o] = d > half || y === 44 ? 'k' : 'YYyrrY'[Math.floor((y * 1.6 + (x - x0) * .55 + f * 3.3 + 9.9) % 9.9 / 1.65)]; }
  }
  put(to, puffs(44 + 2 * o, 46 + o, [[11, 17, 7], [16, 11, 7], [25, 9, 7.5], [32, 15, 7.5], [22, 18, 11.5], [13, 22, 6], [31, 22, 6]].map(([x, y, r]) => [x + o, y + o, r + fat]), 'k', 'Y', 'r', 'y'), 4, 4);
  put(to, ZFACE[mood], 14 + o, 13 + o);
  for (const [i, [x, y]] of {grumpy:[[1, 28], [38, 28]], boast:[[1, 27], [40, 4]], shock:[[0, 3], [41, 3]], cry:[[0, 30], [39, 30]], suck:[[0, 6], [42, 6]], dizzy:[[0, 2], [42, 2]], away:[[5, 26], [34, 26]], side:[[0, 27], [36, 27]]}[mood].entries()) put(to, fist, x + o + (i ? fat : -fat), y + o);
  if (mood === 'cry') for (const x of [16, 32]) { put(to, river(29, f), x + o, 19 + o); put(to, ['.bwccwb.', 'bccwwccb'], x - 2 + o, 47 + o); }
  return to.map(r => r.join(''));
}

// The masked man: a grown-up, 5 rows taller than the children. S suit, T its shade, M chest, W hands, L belt, P trousers, F boots
const LEGS = ['......kLLLLLLLLLLk......', '......kPPPPPPPPPPk......', '......kPPPPPPPPPPk......', '......kPPPPkkPPPPk......', '......kPPPk..kPPPk......', '......kPPPk..kPPPk......', '......kFFFk..kFFFk......', '.....kFFFFk..kFFFFk.....', '.....kkkkkk..kkkkkk.....'];
const MAN = {
  arms:[...rows(`
.......kkSSSSSSkk.......
.....kkSSSSSSSSSSkk.....
...kkSSSSSSSSSSSSSSkk...
..kSSSSSSSSSSSSSSSSSSk..
..kSSSSSSSSSSSSSSSSSSk..
.kSSSkMMMMMMMMMMMMkSSSk.
.kSSSkMMMMMMMMMMMMkSSSk.
.kSSSkkkkkkkkkkkkkkSSSk.
.kSSSSSSSSSSSSkWWWkSSSk.
.kTSSSSSSSSSSSSkWWWkSSk.
..kTTSSkkkkSSSSSkkkSSSk.
..kkkkCWWWkTkkkkSSSSSTk.
....kkCWWkTSSSSSSSSTTk..
.....kkkkkTTTTTTTTTkk...`), ...LEGS],
  point:[...rows(`
.......kkSSSSSSkk...................
.....kkSSSSSSSSSSkk.................
...kkSSSSSSSSSSSSSSkkkkkkkk.........
..kSSSSSSSSSSSSSSSSSSSSSSSCkkk.kkkkk
..kSSSSSSSSSSSSSSSSSSSSSSSCWWWkWWWWk
.kSSSkMMMMMMMMMMSSSSSSSSSSCWWWWWkkkk
.kSSSkMMMMMMMMMMMkTTTTTTTTCWWWWk....
.kSSSkMMMMMMMMMMMkkkkkkkkkkkkkk.....
.kSSSkMMMMMMMMMMMk..................
.kSSSkMMMMMMMMMMMk..................
.kCCCkMMMMMMMMMMMk..................
.kWWWkMMMMMMMMMMMk..................
.kWWWkMMMMMMMMMMMk..................
..kkkkMMMMMMMMMMMk..................`), ...LEGS]};
const HELMET = `
...........kk...........
..........kyyk..........
.......kkkkyykkkk.......
.....kkrrrkyykrrrkk.....
....krqqrrkyykrrrrrk....
...krqrrrrkyykrrrrrrk...
..krqrrrrrkyykrrrrrrrk..
..krrrrrrrkyykrrrrrrrk..
.krrrrrrrrrkkrrrrrrrrrk.
.krkkkkkkkkkkkkkkkkkkrk.
.kk111111111111111111kk.
.k1cccc1111111111cccc1k.
.k1ccwwcc111111ccwwcc1k.
.k111cccc111111cccc111k.
.kk111111111111111111kk.
.krkkkkkkkkkkkkkkkkkkrk.
..kRrriiiiiiiiiiiirrRk..
..kRRriikikikikiiirRRk..
...kkRRiiiiiiiiiiRRkk...
.....kkkkkkkkkkkkkk.....`;
const MAN_W = 64, MAN_H = 48;
function man(head, colours, pose, back) {
  const to = grid(MAN_W, MAN_H), X = 20, Y = 24;
  if (back) back(to, X, Y);
  put(to, MAN[pose], X, Y, colours);
  return put(to, head, X, 4).map(r => r.join(''));
}
// pose: arms, point. To vanish: teleport(masked('arms'), 1). f moves the cape: the wind blows it to the left.
const masked = (pose, f = 0) => man(HELMET, {S:'2', T:'1', M:'r', W:'w', C:'r', L:'y', P:'2', F:'r'}, pose, (to, X, Y) => {
  for (let x = 0; x < 24; x++) {
    const top = Y + Math.round(1 + Math.sin(x * .4 + f * 1.6) * 1.5 - x * .1), h = 7 + Math.round(x * .5 + Math.sin(x * .7 + f));
    for (let j = 0; j < h; j++) if (to[top + j]) to[top + j][X + 5 - x] = !j || j === h - 1 || x === 23 ? 'k' : (j + (x >> 3)) % 5 === 4 ? 'Y' : 'y';
  }
});
// He vanishes: f = 0 whole, 1 in stripes, 2 almost gone, 3 only sparks
function teleport(src, f) {
  const rnd = dice(9 + f), w = src[0].length, mid = w / 2;
  return !f ? src : src.map((r, y) => Array.from({length:w}, (_, x) => {
    const go = (y % 4 < 2 ? 1 : -1) * [0, 3, 7][f], thin = [0, 1, 1.9][f], from = f < 3 ? r[Math.round(mid + (x - mid - go) * thin)] : 0;
    if (from && from !== '.' && (f < 2 || y % 4 % 2 < 1) && rnd(9) > f) return from === 'k' && f > 1 ? 'b' : f > 1 || rnd(5) < 1 ? 'ecw'[rnd(3)] : from;
    return Math.abs(x - mid) < 20 && !rnd(f < 3 ? 60 : 34) ? 'ecwy'[rnd(4)] : '.';
  }).join(''));
}

// The big brother, without the mask. Only for the end of the game: no child may see him before.
const BROTHER = `
........................
........................
........................
........................
........................
........................
........................
........................
........................
..kHhhhhhhhhhhhhhhhhHk..
..kHhsssssssssssssshHk..
..kHsshhhhsssshhhhssHk..
.kkdssssssssssssssssdkk.
.ksdssswksssssswksssdsk.
.ksdssskksssssskksssdsk.
.kkdssskkssddsskksssdkk.
...kdssssssddssssssdk...
...kdsssshhhhhhssssdk...
...kdssshhRRRRhhsssdk...
...kdsssssshhssssssdk...
....kdsssshhhhssssdk....
.....kdsshhhhhhssdk.....
......kkdhhhhhhdkk......
........kkhhhhkk........`;
const LAPTOP = `
...kkkkkkkkkkkkkkkkkk...
...k5555555555555555k...
...k4444444444444444k...
...k4444444yy4444444k...
...k444444yyyy444444k...
...k4444444yy4444444k...
...k4444444444444444k...
...k4444444444444444k...
..kssk333333333333kssk..
kkkkkkkkkkkkkkkkkkkkkkkk`;
// Big curly hair, wider than the face
const CURLS = puffs(30, 16, [[5, 9, 4], [7, 5, 4], [12, 3.7, 3.7], [17, 4, 3.8], [22, 5, 4], [25, 9, 4], [4.5, 11, 3], [9, 11, 2.6], [13, 10.5, 3], [17, 11, 2.6], [21, 11, 3], [25.5, 11, 3], [15, 7.5, 5]], 'k', 'h', 'h', 'h').map(r => [...r]);
for (const [x, y] of [[6, 3], [11, 2], [16, 2], [21, 3], [4, 7], [9, 6], [14, 6], [19, 6], [24, 7], [6, 10], [12, 10], [17, 10], [22, 10]]) put(CURLS, ['.HH.', 'H..k', '.kk.'], x, y);
put(CURLS, ['hh.hhh..hhh..hh.hh'], 6, 14);
// pose: arms, point, pc (at his desk)
function brother(pose) {
  const to = man([], {S:'1', T:'2', M:'1', W:'s', C:'s', L:'k', P:'B', F:'w'}, pose === 'pc' ? 'arms' : pose).map(r => [...r]);
  // short sleeves: under them the arms are bare
  const bare = (x1, y1, x2, y2) => { for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) if ('12'.includes(to[y][x])) to[y][x] = to[y][x] === '1' ? 's' : 'd'; };
  if (pose === 'point') { bare(38, 26, 46, 31); bare(20, 31, 24, 38); put(to, ['Y', 'w', 'b'].map(c => c + c + c), 22, 29); put(to, Array(3).fill('Ywb'), 36, 27); }
  else { bare(20, 32, 43, 37); for (const x of [22, 39]) put(to, ['YYY', 'www'], x, 30); }
  put(to, ['..ssssss..', 'wbbssssbbw', 'YwwbbbbwwY', '.YYwwwwYY.', '...YYYY...'], 27, 24);
  if (pose === 'pc') { put(to, LAPTOP, 20, 31); put(to, ['k'.repeat(44), 'k' + 't'.repeat(42) + 'k', 'k' + 'N'.repeat(42) + 'k', 'k'.repeat(44), ...Array(4).fill('..kNNk' + '.'.repeat(32) + 'kNNk..')], 10, 40); }
  put(to, BROTHER, 20, 1);
  return put(put(grid(MAN_W, MAN_H + 3), to.map(r => r.join('')), 0, 3), CURLS.map(r => r.join('')), 17, 0).map(r => r.join(''));
}

const PARROT = `
.......kkkkkk.........
......krrrrrrkk.......
.....krrrrrrrrrk......
....krrrwwwrrrrk......
..kkkrrwwkwwrrrrk.....
.kyyykrwwkwwrrrrk.....
kyyyyykrwwwrrrrrk.....
kyYkkkkrrrrrrrrrk.....
kYkYYYkrrrrrrrrrrk....
.kkYYkrrrrrrrrrrrk....
...kkkrrrrrryyyyrk....
.....krrrrryGGGyyk....
....krrrrrryGGGGyyk...
....krrrrrryGGGGGyk...
....krrrrrrybbGGGbk...
....krrrrrrrbbbbbbk...
.....krrrrrrbBbbBbbk..
.....kkrrrrrkbBbbBbk..
......kkrrrrrkbbbBbbk.
.....YkYkkkYkkkkbbBbbk
.....kYkk.kYkk.kkrrbbk
................krrrrk
.................krrrk
..................kkk.`;

// ---------- sprites as CSS classes ----------
// px('star') gives the HTML of one sprite. Its size follows --p, the size of one art pixel on that screen.
// Two or more frames stand side by side in one picture, CSS moves it.
const sheet = document.head.appendChild(document.createElement('style')).sheet;
const made = new Set();
function url(frames) {
  const all = frames.map(rows), w = all[0][0].length, h = all[0].length, c = canvas(w * all.length, h), ctx = c.getContext('2d');
  all.forEach((f, i) => paint(ctx, f, i * w));
  return [c.toDataURL(), w, h];
}
function px(name, cls = '', make = () => Array.isArray(SPRITES[name][0]) ? SPRITES[name] : [SPRITES[name]]) {
  if (!made.has(name)) {
    const frames = make(), [u, w, h] = url(frames);
    sheet.insertRule(`.s-${name}{--w:${w};--h:${h};--n:${frames.length};background-image:url(${u})}`);
    made.add(name);
  }
  return `<i class="px s-${name} ${cls}"></i>`;
}
const turn = src => { const r = rows(src); return r.map((_, y) => r.map((_, x) => r[r.length - 1 - x][y]).join('')); };
const stack = (w, h, ...parts) => parts.reduce((to, [src, x, y]) => put(to, src, x, y), grid(w, h)).map(r => r.join(''));
// A round thing: d pixels wide, an edge, a fill and a shine
function disc(d, edge, fill, shade, shine = 'w') {
  const m = (d - 1) / 2, wide = d > 20 ? 2 : 1;
  return Array.from({length:d}, (_, y) => Array.from({length:d}, (_, x) => {
    const r = Math.hypot(x - m, y - m), hi = Math.hypot(x - m * .6, y - m * .55);
    return r > d / 2 ? '.' : r > d / 2 - wide ? edge : hi < d * .09 ? shine : Math.hypot(x - m * .8, y - m * .8) > d * .46 ? shade : fill;
  }).join(''));
}
const RAINBOW = Array.from({length:62}, (_, y) => Array.from({length:124}, (_, x) => {
  const puff = [[8, 56, 7], [16, 54, 8], [2, 58, 5], [108, 54, 8], [116, 56, 7], [122, 58, 5]].some(([a, b, r]) => Math.hypot(x - a, y - b) < r);
  const r = Math.floor((61.5 - Math.hypot(x - 61.5, y - 61.5)) / 2);
  return puff ? 'w' : 'rYylbv'[r] || '.';
}).join(''));
const SPRITES = {
  torch:[TORCH(0), TORCH(1)], tower:TOWER, temple:stack(56, 37, [TEMPLE, 0, 0], [ABC, 20, 6], [VINE, 18, 13], [VINE, 38, 17]),
  pond:POND, bubbles:stack(44, 26, [disc(17, 'w', 'c', 'C'), 14, 0], [disc(11, 'w', 'c', 'C'), 2, 13], [disc(9, 'w', 'c', 'C'), 33, 15]),
  workshop:stack(40, 36, [WORKSHOP, 0, 7], [GEAR, 17, 0], [FRIEND, 10, 15], [VINE, 2, 14]), cube:CUBE,
  palm:PALM, boat:BOAT, dog:DOG, tent:TENT, turtle:TURTLE, balloon:BALLOON, dolphin:DOLPHIN, rainbow:RAINBOW, chest:CHEST, castle:CASTLE,
  star:STAR, nostar:swap(STAR, {y:'3', Y:'2', w:'3'}), mini:MINI, nomini:swap(MINI, {y:'4'}), lock:LOCK,
  robot:ROBOT, rock:ROCK, battery:BATTERY, egg:EGG, chick:CHICK, hog:HOG,
  up:ARROW, right:turn(ARROW), down:turn(turn(ARROW)), left:turn(turn(turn(ARROW))), turnR:BEND, turnL:mirror(BEND),
  hanger:HANGER, speaker:SPEAKER, mute:MUTE, giftbox:GIFTBOX, flame:FLAME2.map(rows), board:BOARD,
  gem:GEM, full:FULL, magic:stack(22, 22, [disc(22, 'k', 'v', 'V', 'v'), 0, 0], [rows(HAND).slice(0, 6), 7, 11], [MINI, 8, 3])};
// The fireplace is 64x24. Two stones and two logs are missing: the children bring them.
SPRITES.log = LOG; SPRITES.pebble = PEBBLE; SPRITES.mouse = MOUSE; SPRITES.parrot = PARROT;
SPRITES.hearth = stack(64, 24, [Array.from({length:12}, (_, y) => Array.from({length:52}, (_, x) => Math.hypot((x - 25.5) / 26, (y - 5.5) / 6) < 1 ? (Math.hypot((x - 25.5) / 20, (y - 5.5) / 4) < 1 ? 'h' : 'n') : '.').join('')), 6, 8], [PEBBLE, 9, 2], [PEBBLE, 25, 0], [PEBBLE, 41, 2]);
SPRITES.hearthFront = stack(64, 24, [PEBBLE, 17, 14], [PEBBLE, 33, 14]);
const CAMP = [[LOG, 5, 9], [swap(mirror(LOG), {N:'n', t:'N'}), 5, 5], [PEBBLE, 0, 11], [PEBBLE, 22, 11], [PEBBLE, 11, 13]];
SPRITES.camp = stack(36, 38, ...CAMP.map(([s, x, y]) => [s, x, y + 16]));
SPRITES.campfire = [0, 1, 2].map(f => stack(36, 38, ...CAMP.slice(0, 2).map(([s, x, y]) => [s, x, y + 16]), [blaze(2, f), 7, 1], ...CAMP.slice(2).map(([s, x, y]) => [s, x, y + 16])));
// A ready drawing (rows of letters) into a picture of draw()
const put2 = (dot, src, x, y) => src.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') dot(c, x + i, y + j); }));
// The five places of level 1, before and after: the word is gone, the word is back. All stand on their lowest row.
const draw = (w, h, fn) => { const to = grid(w, h); fn((c, x, y, a = 1, b = 1) => { for (let j = y; j < y + b; j++) for (let i = x; i < x + a; i++) if (to[j]?.[i]) to[j][i] = c; }); return to.map(r => r.join('')); };
const planks = (dot, x, y, w, h) => { dot('k', x, y, w, h); dot('t', x + 1, y + 1, w - 2, h - 2); for (let j = y + 5; j < y + h - 1; j += 5) dot('N', x + 1, j, w - 2); };
// The parrot of the words, big, 88x72. Drawn from round shapes, so every part can turn: a shape gives a mask, the mask gets a dark edge outside and a shade below right.
// open 0 to 1: the beak. tilt: the head back. eye: open, wide, shut or up. wing, far: how far each wing is up. tongue: its tip. puff: cheeks full of air. ear: the size of the ear.
const BW2 = 88, BH2 = 72, SKY = 10, pen = canvas(BW2, BH2).getContext('2d', {willReadFrequently:true});   // SKY: rows above it, for the crest and the open beak
function bird({open = 0, tilt = 0, eye = 'open', wing = 0, far = 0, tongue = 0, puff = 0, ear = 0, low = 0}) {
  const to = grid(BW2, BH2), deg = Math.PI / 180;
  // colour: a letter or a function of x and y. shade: the letter of the dark side
  const shape = (colour, shade, path, edge = 'k') => {
    pen.setTransform(1, 0, 0, 1, 0, 0); pen.clearRect(0, 0, BW2, BH2); pen.translate(0, SKY); pen.beginPath(); path(pen); pen.fill();
    const d = pen.getImageData(0, 0, BW2, BH2).data, on = (x, y) => x >= 0 && y >= 0 && x < BW2 && y < BH2 && d[(y * BW2 + x) * 4 + 3] > 127;
    for (let y = 0; y < BH2; y++) for (let x = 0; x < BW2; x++) {
      if (on(x, y)) to[y][x] = shade && !on(x + 2, y + 2) ? shade : typeof colour === 'string' ? colour : colour(x, y - SKY);
      else if (edge && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) to[y][x] = edge;
    }
  };
  const feathers = (px, py, side, up) => shape((x, y) => { const d = Math.hypot(x - px, y - py); return d < 9 ? 'r' : d < 12 ? 'y' : d < 17 ? 'G' : (x + y) % 6 ? 'b' : 'B'; }, null, c => {
    c.translate(px, py); c.scale(side, 1); c.rotate(-up * deg); c.moveTo(-6, -4); c.bezierCurveTo(4, -9, 13, 2, 14, 14); c.lineTo(15, 25); c.lineTo(11, 22); c.lineTo(9, 27); c.lineTo(6, 22); c.lineTo(3, 25); c.bezierCurveTo(-1, 16, -7, 8, -6, -4); });
  // from the middle of the head, turned with it
  const hx = 50, hy = 21 + low, head = fn => c => { c.translate(hx + 5, hy + 12); c.rotate(tilt * deg); c.translate(-5, -12); fn(c); };

  shape((x, y) => (x + y) % 7 < 2 ? 'B' : y > 55 ? 'r' : 'b', null, c => { c.moveTo(62, 46); c.lineTo(86, 57); c.lineTo(82, 58); c.lineTo(84, 61); c.lineTo(76, 59); c.lineTo(58, 56); });
  if (far) feathers(48, 36, -1, far);
  shape('Y', null, c => { c.rect(50, 57, 3, 3); c.rect(47, 59, 6, 1); c.rect(59, 57, 3, 3); c.rect(56, 59, 6, 1); });
  shape('r', 'R', c => { c.moveTo(43, 24 + low); c.bezierCurveTo(37, 40, 41, 58, 55, 58); c.bezierCurveTo(70, 58, 73, 44, 66, 30 + low); c.lineTo(60, 18 + low); });
  for (const [x, y] of [[47, 54], [51, 57], [47, 60], [52, 63]]) to[y][x] = to[y][x + 2] = to[y + 1][x + 1] = 'R';   // the feathers of the belly
  const crest = 10 + open * 26;
  for (const k of [2, 1, 0]) shape(k === 1 ? 'y' : 'r', 'R', head(c => { c.translate(3, -10); c.rotate((k * 22 - 6 + crest) * deg); c.ellipse(0, -5, 2.6, 8, 0, 0, 7); }));
  shape('r', 'R', head(c => c.ellipse(0, 0, 13.5, 13, 0, 0, 7)));

  // the mouth: first the dark inside, then the tongue, then the two halves of the beak over it
  const size = 1 + open * .5, up = open * 37, down = -open * 72, at = (x, y, r) => [-10 + (x * Math.cos(r * deg) - y * Math.sin(r * deg)) * size, 2 + (x * Math.sin(r * deg) + y * Math.cos(r * deg)) * size];
  if (open) {
    const [ax, ay] = at(-14, -1, up), [bx, by] = at(-10, 3, down), [tx, ty] = at(-7 - open * 4, -2 - open, down);
    shape('R', null, head(c => { c.moveTo(-6, -4); c.lineTo(ax, ay); c.quadraticCurveTo((ax + bx) / 2 + 5 * open, (ay + by) / 2, bx, by); c.lineTo(-4, 12); }));
    shape('h', null, head(c => c.ellipse(-13 - open * 2, 3 + open * 3, 2 + open * 4, open * 9, 0, 0, 7)), null);
    if (open > .3) shape('p', 'P', head(c => { c.moveTo(-6, 7); c.quadraticCurveTo(tx + 2, ty - 6 - tongue * 5, tx - 4, ty - 3 - tongue * 8); c.quadraticCurveTo(tx - 9, ty + 1 - tongue * 6, tx - 4, ty + 4); c.lineTo(-6, 16); }));
  }
  const half = (fn, turn) => head(c => { c.translate(-10, 2); c.rotate(turn * deg); c.scale(size, size); fn(c); });
  shape('Y', 'N', half(c => { c.moveTo(3, 0); c.lineTo(-13, 1); c.bezierCurveTo(-14, 8, -5, 11, 4, 9); }, down));
  shape('y', 'Y', half(c => { c.moveTo(4, -9); c.bezierCurveTo(-10, -13, -20, -6, -18, 9); c.bezierCurveTo(-15, 3, -9, 1, 3, 2); }, up));
  shape('A', null, half(c => c.ellipse(-3, -6, 4, 1.2, -14 * deg, 0, 7), up), null);   // light on the beak

  if (puff) shape('q', 'r', head(c => c.ellipse(-3, 8, 6.5, 5.5, 0, 0, 7)));
  const big = eye === 'wide' ? 7 : 5.5;
  if (eye === 'shut') { shape('k', null, head(c => { c.moveTo(-5, -9); c.lineTo(5, -3.5); c.lineTo(-5, 2); c.lineTo(-5, -.5); c.lineTo(0, -3.5); c.lineTo(-5, -6.5); }), null); }
  else {
    shape('w', '5', head(c => c.ellipse(-2, -4, big, big, 0, 0, 7)));
    shape('k', null, head(c => c.ellipse(eye === 'up' ? -2 : -3, eye === 'up' ? -7 : -4, eye === 'wide' ? 1.6 : 2.6, eye === 'wide' ? 1.6 : 2.8, 0, 0, 7)), null);
    if (eye !== 'wide') shape('w', null, head(c => c.rect(-3, eye === 'up' ? -9 : -6, 1.6, 1.6)), null);
  }
  feathers(60, 35, 1, wing);
  if (ear) {
    const e = fn => c => { c.translate(68, 17); c.rotate(12 * deg); c.scale(ear, ear); fn(c); };
    shape('s', 'd', e(c => { c.moveTo(-6, 9); c.bezierCurveTo(-13, -3, -8, -15, 3, -14); c.bezierCurveTo(13, -13, 13, 1, 6, 5); c.bezierCurveTo(4, 12, -2, 15, -6, 9); }));
    shape('q', null, e(c => { c.moveTo(-3, 4); c.bezierCurveTo(-8, -4, -4, -11, 3, -10); c.bezierCurveTo(9, -8, 8, -1, 3, 1); c.bezierCurveTo(2, 7, -1, 8, -3, 4); }), 'd');
    shape('H', null, e(c => c.ellipse(1, -3, 2.6, 4, 20 * deg, 0, 7)), null);
  }
  return to.map(r => r.join(''));
}
SPRITES['parrot-ear'] = [1, 1.13].map(ear => bird({ear, tilt:ear > 1 ? 9 : 6}));
// 0 fills its cheeks, 1 to 4 the beak opens, 5 as wide as 4 with the tongue up, 6 is pleased with itself
SPRITES['parrot-talk'] = [{puff:1, eye:'shut', low:3, tilt:-8}, {open:.25, tilt:2}, {open:.5, tilt:5, wing:25}, {open:.78, tilt:8, wing:55, eye:'wide'}, {open:1, tilt:11, wing:85, eye:'wide'}, {open:1, tilt:15, wing:100, eye:'wide', tongue:1}, {tilt:6, eye:'shut'}].map(bird);
SPRITES['parrot-shrug'] = bird({eye:'up', tilt:12, wing:105, far:105});
SPRITES.mic = `
...kkkk...
..k5555k..
..k5i55k..
..k3333k..
..k5i55k..
..k3333k..
k.k5555k.k
k.k5555k.k
.k.kkkk.k.
..k....k..
...kkkk...
....kk....
....kk....
..kkkkkk..`;
SPRITES.home = draw(44, 42, dot => {
  dot('k', 31, 2, 7, 14); dot('4', 32, 3, 5, 13); dot('5', 32, 3, 5, 2);
  planks(dot, 6, 19, 32, 23);
  for (let y = 0; y < 20; y++) { const half = 3 + y; dot('k', 22 - half, y + 1, half * 2, 1); if (y) dot(y % 5 ? 'r' : 'R', 23 - half, y + 1, half * 2 - 2, 1); }
  dot('k', 1, 21, 42, 1);
  dot('k', 11, 28, 9, 14); dot('n', 12, 29, 7, 13); dot('y', 17, 35, 1, 2);
  dot('k', 25, 27, 9, 9); dot('y', 26, 28, 7, 7); dot('w', 26, 28, 3, 3); dot('k', 29, 28, 1, 7); dot('k', 26, 31, 7, 1);
});
SPRITES.ruin = draw(44, 42, dot => {
  planks(dot, 6, 28, 6, 14); planks(dot, 11, 33, 5, 9); planks(dot, 28, 35, 6, 7); planks(dot, 33, 24, 5, 18);
  dot('k', 17, 38, 12, 4); dot('N', 18, 39, 10, 2); dot('k', 1, 39, 6, 3); dot('r', 2, 40, 4, 1); dot('k', 21, 35, 7, 4); dot('r', 22, 36, 5, 2);
  dot('w', 6, 27, 6); dot('w', 33, 23, 5); dot('w', 11, 32, 5);
});
const TRUNK = dot => { dot('k', 14, 28, 10, 16); dot('N', 15, 28, 8, 16); dot('n', 20, 28, 3, 16); dot('k', 11, 42, 16, 2); dot('N', 12, 42, 14, 1); };
SPRITES.tree = stack(38, 44, [draw(38, 44, TRUNK), 0, 0], [puffs(38, 34, [[12, 21, 9], [26, 21, 9], [19, 12, 11], [19, 21, 9]], 'k', 'G', 'g', 'l'), 0, 0],
  ...[[9, 20], [22, 9], [25, 23], [15, 26], [13, 11]].map(([x, y]) => [['.rr.', 'rqrr', 'rrrR', '.RR.'], x, y]));
SPRITES.stump = draw(38, 44, dot => { TRUNK(dot); dot('.', 0, 0, 38, 34); dot('k', 13, 33, 12, 5); dot('t', 14, 34, 10, 3); dot('N', 16, 35, 6, 1); });
// The seed of the tree: in dry ground, in wet ground, and the first leaves
const soil = (c, extra) => draw(38, 44, dot => { dot('k', 6, 38, 26, 6); dot(c, 7, 39, 24, 5); dot('k', 11, 35, 16, 3); dot(c, 12, 36, 14, 3); extra(dot); });
const SEED = dot => { dot('k', 15, 29, 8, 8); dot('t', 16, 30, 6, 6); dot('a', 17, 31, 2, 2); };
SPRITES.seed = soil('A', dot => { SEED(dot); for (const [x, y] of [[9, 41], [17, 39], [26, 42]]) dot('n', x, y, 4, 1); });
SPRITES.wet = soil('n', SEED);
// The seed and a piece of wall alone, for the sentences
SPRITES.kernel = draw(38, 38, SEED);
SPRITES.bricks = draw(30, 24, dot => { dot('k', 0, 0, 30, 24); for (let y = 0; y < 4; y++) for (let x = y % 2 ? -5 : 0; x < 30; x += 10) { const a = Math.max(x, 0) + 1; dot('r', a, y * 6 + 1, Math.min(x + 10, 30) - a, 5); } });
SPRITES.sprout = soil('n', dot => { dot('k', 17, 22, 4, 14); dot('G', 18, 23, 2, 13); for (const x of [9, 20]) { dot('k', x, 18, 9, 7); dot('l', x + 1, 19, 7, 5); } });
const HAT = ['.....kkkkkk.....', '....kaaaaaak....', '....kaaaaaAk....', '....krrrrrRk....', '.kkkkrrrrrRkkkk.', 'kaaaaaaaaaaaaaAk', '.kkkkkkkkkkkkkk.'];
const POST = dot => { dot('k', 16, 14, 6, 30); dot('N', 17, 15, 4, 29); dot('n', 20, 15, 1, 29); dot('k', 8, 22, 22, 5); dot('N', 9, 23, 20, 3); };
SPRITES.tied = stack(38, 44, [draw(38, 44, dot => { POST(dot); for (let y = 28; y < 40; y += 3) { dot('a', 16, y, 6, 1); dot('A', 16, y + 1, 6, 1); } dot('k', 8, 27, 1, 9); dot('a', 9, 27, 1, 9); }), 0, 0], [HAT, 11, 9]);
SPRITES.gust = [0, 1].map(f => stack(38, 44, [draw(38, 44, POST), 0, 0], [HAT, 20 + f, 1 + f],
  [draw(38, 44, dot => { for (const [x, y, n] of [[0, 8, 14], [4, 13, 10], [0, 32, 12], [24, 34, 12], [22, 18, 14]]) { dot('w', x + f * 2, y, n, 1); dot('c', x + f * 2 + n, y - 1, 2, 1); dot('c', x + f * 2 + 2, y + 1, n - 4, 1); } }), 0, 0]));
const gate = open => draw(46, 46, dot => {
  for (let y = 0; y < 46; y++) { const half = y < 20 ? Math.sqrt(Math.max(0, 23 ** 2 - (22 - y) ** 2)) : 23, a = Math.round(23 - half); dot('k', a, y, 46 - 2 * a); dot(y % 8 ? '4' : '3', a + 1, y, 44 - 2 * a); for (const x of y % 16 < 8 ? [4, 41] : [2, 43]) if (Math.min(x, 45 - x) > a) dot('3', x, y); }
  for (let y = 7; y < 46; y++) { const half = y < 22 ? Math.sqrt(Math.max(0, 16 ** 2 - (22 - y) ** 2)) : 16, a = Math.round(23 - half); dot('k', a, y, 46 - 2 * a); dot(open ? (y < 20 ? 'y' : y < 34 ? 'a' : 'w') : 'N', a + 1, y, 44 - 2 * a); if (!open) for (const x of [14, 22, 23, 31]) if (x > a) dot(x === 22 || x === 23 ? 'k' : 'n', x, y); }
  if (!open) for (const x of [15, 25]) { dot('k', x, 27, 7, 8); dot('y', x + 1, 28, 5, 6); dot('k', x + 3, 30, 1, 3); }
});
SPRITES.gate = gate(false); SPRITES.gateOpen = gate(true);
// The last door of level 1: two wings in a stone arch, a lock on each
const bigDoor = open => draw(76, 68, dot => {
  const arch = (r, y) => Math.round(38 - (y < 38 ? Math.sqrt(Math.max(0, r * r - (38 - y) ** 2)) : r));
  for (let y = 0; y < 68; y++) { const a = arch(38, y); dot('k', a, y, 76 - 2 * a); dot(y % 9 ? '4' : '3', a + 1, y, 74 - 2 * a); for (const x of y % 18 < 9 ? [4, 71] : [2, 73]) if (Math.min(x, 75 - x) > a) dot('3', x, y); }
  for (let y = 8; y < 68; y++) { const a = arch(30, y); dot('k', a, y, 76 - 2 * a); dot(open ? (y < 30 ? 'y' : y < 50 ? 'a' : 'w') : y % 24 > 20 ? '3' : 'N', a + 1, y, 74 - 2 * a); if (!open) for (const x of [15, 30, 37, 38, 45, 60]) if (x > a && 75 - x > a) dot(x === 37 || x === 38 ? 'k' : 'n', x, y); }
});
SPRITES.lastdoor = bigDoor(false); SPRITES.lastdoorOpen = bigDoor(true);
// The stone of a secret letter, and the empty place for one
SPRITES.shinestone = draw(20, 18, dot => { put2(dot, disc(16, 'k', 'y', 'Y', 'w'), 2, 1); for (const [x, y] of [[1, 3], [18, 2], [17, 14]]) { dot('w', x, y - 1, 1, 3); dot('w', x - 1, y, 3, 1); } });
SPRITES.nostone = draw(20, 18, dot => { put2(dot, disc(16, 'k', '3', '3', '3'), 2, 1); });
// Level 2: the fruit of the tree and the hungry animals
SPRITES.fruit = draw(9, 10, dot => { put2(dot, disc(8, 'k', 'r', 'R', 'w'), 0, 2); dot('k', 4, 0, 1, 3); dot('g', 5, 0, 3, 2); });
SPRITES.cow = draw(40, 30, dot => { const box = (c, x, y, w, h) => { dot('k', x, y, w, h); dot(c, x + 1, y + 1, w - 2, h - 2); };
  for (const x of [13, 19, 29, 34]) box('w', x, 20, 5, 10); box('w', 11, 9, 29, 15); dot('k', 17, 10, 7, 6); dot('k', 29, 15, 8, 6); box('w', 1, 2, 16, 17); dot('a', 3, 0, 2, 3); dot('a', 13, 0, 2, 3); box('P', 0, 11, 15, 9); dot('k', 3, 14, 2, 2); dot('k', 10, 14, 2, 2); dot('k', 4, 6, 2, 3); dot('k', 11, 6, 2, 3); });
SPRITES.hen = draw(22, 22, dot => { put2(dot, disc(15, 'k', 'w', 'e', 'w'), 5, 5); put2(dot, disc(10, 'k', 'w', 'e', 'w'), 1, 1); dot('r', 4, 0, 4, 2); dot('y', 0, 5, 3, 3); dot('k', 4, 4, 2, 2); dot('r', 3, 9, 2, 3); dot('y', 9, 19, 2, 3); dot('y', 14, 19, 2, 3); });
// The word "roof": the top of the house alone
SPRITES.roof = draw(44, 22, dot => { for (let y = 0; y < 20; y++) { const half = 3 + y; dot('k', 22 - half, y + 1, half * 2, 1); if (y) dot(y % 5 ? 'r' : 'R', 23 - half, y + 1, half * 2 - 2, 1); } dot('k', 1, 21, 42, 1); });
// The wind puzzle: a sack in one of 5 colours, a rope, and the rope around a thing with its two pegs
const sack = c => draw(28, 24, dot => { dot('k', 9, 0, 10, 5); dot(c, 10, 1, 8, 3); for (let y = 5; y < 24; y++) { const half = Math.min(13, 6 + y - 4, y > 21 ? 34 - y : 13); dot('k', 14 - half, y, half * 2); if (y < 23) { dot(c, 15 - half, y, half * 2 - 2); if (y > 7) dot('w', 17 - half, y, 2); } } dot('a', 8, 5, 12, 2); });
['r', 'b', 'l', 'P', 'y'].forEach((c, i) => SPRITES['sack' + i] = sack(c));
SPRITES.crate = draw(28, 24, dot => { planks(dot, 0, 0, 28, 24); for (const x of [0, 23]) { dot('k', x, 0, 5, 24); dot('N', x + 1, 1, 3, 22); } });
SPRITES.bighat = rows(HAT).flatMap(r => { const wide = [...r].map(c => c + c).join(''); return [wide, wide]; });
SPRITES.rope = Array.from({length:16}, (_, y) => Array.from({length:20}, (_, x) => { const d = Math.hypot((x - 9.5) / 10, (y - 7.5) / 8); return d > 1 || d < .3 ? '.' : d > .88 || d < .42 ? 'k' : Math.floor(d * 12) % 2 ? 'A' : 'a'; }).join(''));
SPRITES.tie = draw(34, 30, dot => { for (const [x, y, w, h] of [[0, 14, 34, 4], [15, 0, 4, 30]]) { dot('k', x, y, w, h); dot('a', x + (w < h), y + (w > h), w > h ? w : 2, w > h ? 2 : h); } dot('k', 12, 11, 10, 10); dot('A', 13, 12, 8, 8); dot('a', 15, 14, 4, 4); });
// The arrow above the place to click
SPRITES.here = draw(18, 17, dot => { for (const [c, d] of [['k', 0], ['y', 1]]) { dot(c, 5 + d, d, 8 - 2 * d, 9); for (let i = 0; i < 9 - 2 * d; i++) dot(c, i + 2 * d, 8 + d + i, 18 - 2 * i - 4 * d, 1); } });
SPRITES.scroll = draw(32, 22, dot => { dot('k', 2, 2, 28, 18); dot('a', 3, 3, 26, 16); for (const x of [0, 27]) { dot('k', x, 0, 5, 22); dot('A', x + 1, 1, 3, 20); dot('a', x + 1, 1, 1, 20); } for (const [x, y] of [[7, 14], [10, 12], [13, 13], [16, 11], [18, 8]]) dot('n', x, y, 2, 1); for (const k of [0, 1, 2, 3, 4]) { dot('r', 20 + k, 4 + k, 2, 1); dot('r', 24 - k, 4 + k, 2, 1); } });
// ---------- the ice puzzle. Everything on it is drawn on half the grid, one cell is 40x40 ----------
SPRITES.snowblock = draw(36, 36, dot => { dot('k', 2, 0, 32, 36); dot('k', 0, 2, 36, 32); dot('e', 2, 2, 32, 32); dot('w', 2, 2, 32, 13); dot('c', 2, 29, 32, 5); dot('k', 2, 15, 32, 1); for (const [x, y] of [[6, 20], [20, 24], [27, 19]]) dot('w', x, y, 4, 2); for (const [x, y] of [[8, 6], [22, 9]]) dot('e', x, y, 5, 2); });
SPRITES.boulder = stack(40, 36, [disc(36, 'k', '4', '3', '5'), 2, 0], [puffs(32, 17, [[8, 8, 6], [16, 6, 5], [24, 8, 6], [16, 11, 4]], 'k', 'w', 'e', 'w'), 4, 0]);
// A thing inside a block of ice, 0 to 3 cracks, or free (4)
const frozen = (thing, cracks) => draw(38, 34, dot => {
  if (cracks < 4) { dot('k', 2, 0, 34, 34); dot('k', 0, 2, 38, 30); dot('C', 2, 2, 34, 30); dot('c', 2, 2, 34, 26); }
  const r = rows(thing), x0 = Math.floor((38 - r[0].length) / 2), y0 = Math.floor((34 - r.length) / 2);
  r.forEach((row, y) => [...row].forEach((c, x) => { if (c !== '.') dot(c, x0 + x, y0 + y); }));
  if (cracks < 4) { for (const [x, y, n] of [[5, 5, 9], [5, 8, 4], [28, 24, 5]]) dot('w', x, y, n, 2); for (let k = 0; k < cracks; k++) for (let i = 0; i < 13; i++) { const x = 5 + k * 10 + (i * 7 + k * 3) % 5; dot('B', x, 3 + i * 2, 2, 2); } }
});
// The hero fell on his head into the snow: only the legs stick out, and they kick
const heap = (who, outfit) => ['left', 'right'].map(pose => stack(40, 40, [hero(who, outfit, false, pose).slice(25).reverse(), 0, 7], [puffs(40, 24, [[9, 14, 8], [20, 11, 9], [31, 14, 8], [20, 17, 6]], 'k', 'w', 'e', 'w'), 0, 16]));
// The ice, 7x5 cells, with deep snow all around
function rink() {
  const c = canvas(344, 264), ctx = c.getContext('2d'), dot = brush(ctx), rnd = dice(17);
  dot('k', 0, 0, 344, 264); dot('w', 2, 2, 340, 260);
  for (let i = 0; i < 260; i++) dot('e', 4 + rnd(328), 4 + rnd(254), 4 + rnd(6), 2);
  dot('C', 28, 28, 288, 208); dot('c', 32, 32, 280, 200);
  for (let i = 0; i < 35; i++) { const x = 32 + i % 7 * 40, y = 32 + Math.floor(i / 7) * 40; if (i % 2) dot('e', x, y, 40, 40); for (let k = 0; k < 6; k++) dot('w', x + 8 + k * 2, y + 18 - k * 2, 2, 2); }
  return c;
}
// The frozen ground of our land
function icy(w) {
  const c = canvas(w, 48), dot = brush(c.getContext('2d')), rnd = dice(5);
  dot('c', 0, 0, w, 48); dot('w', 0, 0, w, 2);
  for (let i = 0; i < 46; i++) { const x = rnd(w), y = 4 + rnd(40), n = 3 + rnd(8); for (let k = 0; k < n; k++) dot(i % 3 ? 'e' : 'w', x + k, y - (k >> 1), 1, 1); }
  return c;
}
const heroPx = (who, look, pose = 'idle') => px(`hero${who}${look.o}${+look.g}${pose}`, 'hero ' + pose, () =>
  (pose === 'five' ? ['five'] : pose === 'cheer' ? ['cheer', 'jump'] : pose === 'step' ? ['left', 'down', 'right', 'down'] : pose === 'shock' ? ['shock'] : pose === 'laugh' || pose === 'tears' ? [pose, pose + '2'] : ['idle', 'idle', 'down', 'down', 'idle', 'blink', 'down', 'down']).map(f => hero(who, look.o, look.g, f)));

// ---------- big pictures behind the screens ----------
function dice(seed) { return n => { seed = (seed * 16807) % 2147483647; return seed % n; }; }  // always the same picture
const brush = ctx => (c, x, y, w = 1, h = 1) => { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, w, h); };
// The old stone wall of the temple, dark so that the things in front are clear
function wall(w, h) {
  const c = canvas(w, h), ctx = c.getContext('2d'), dot = brush(ctx), rnd = dice(7), floor = h - Math.round(h * .14);
  dot('1', 0, 0, w, h);
  for (let y = 0, j = 0; y < floor; y += 8, j++) for (let x = -(j % 2) * 8; x < w; x += 16) {
    dot('2', x + 1, y + 1, 15, 7);
    if (!rnd(4)) dot('3', x + 1, y + 1, 15, 1);
    if (!rnd(9)) dot('1', x + 4 + rnd(6), y + 3, 3, 1);
    if (Math.abs(x + 8 - w / 2) > w * .32 && !rnd(12)) { const gem = 'rblyv'[rnd(5)]; dot('k', x + 6, y + 2, 4, 4); dot(gem, x + 7, y + 3, 2, 2); }
  }
  dot('k', 0, floor - 1, w, 1); dot('4', 0, floor, w, 1);
  for (let y = floor + 1, j = 0; y < h; y += 5, j++) for (let x = -(j % 2) * 11; x < w; x += 22) { dot('3', x, y, 21, 4); dot('2', x, y + 4, 22, 1); dot('2', x + 21, y, 1, 4); }
  for (let x = 0; x < w; x += 7) {
    const side = Math.min(x, w - x) / w, long = side < .1 ? 3 + rnd(4) : rnd(5) ? 0 : 1;
    if (long) for (let k = 0; k < long; k++) paint(ctx, VINE, x, k * 7 - 2);
  }
  for (let x = 0; x < w; x += 3 + rnd(12)) { dot('G', x, floor - 2, 1, 2); dot('l', x + 1, floor - 3, 1, 3); dot('G', x + 2, floor - 1); }
  return c;
}
function cloud(dot, x, y) { dot('w', x + 5, y, 10, 3); dot('w', x + 2, y + 3, 21, 3); dot('w', x, y + 6, 27, 3); dot('w', x + 15, y + 1, 6, 3); dot('e', x + 1, y + 9, 25, 1); }
function sky(dot, w, h) { dot('c', 0, 0, w, h); dot('e', 0, Math.round(h * .55), w, h); for (let x = 0; x < w; x += 4) dot('e', x, Math.round(h * .55) - 2, 2, 1); }
function tree(ctx, x, y, d) { 
  paint(ctx, disc(d, 'k', 'G', 'g', 'G'), x, y);
  const dot = brush(ctx), q = d >> 2;
  for (const [a, b] of [[1, 1], [2, .6], [2.7, 1.3], [1.6, 1.8], [.7, 2], [2.4, 2.3], [1.4, 2.8]]) { const i = Math.round(x + a * q), j = Math.round(y + b * q); dot('l', i, j, 3, 1); dot('l', i + 1, j - 1); dot('g', i, j + 1, 2, 1); }
}
// The water of the pond, for the bubble game
function deep(w, h) {
  const c = canvas(w, h), ctx = c.getContext('2d'), dot = brush(ctx), rnd = dice(11), floor = h - 14;
  dot('C', 0, 0, w, h); dot('D', 0, Math.round(h * .62), w, h);
  for (let x = 0; x < w; x += 6) dot('D', x + rnd(3), Math.round(h * .62) - 3, 3, 1);
  for (let i = 0; i < 26; i++) dot(i % 2 ? 'c' : 'D', rnd(w), rnd(Math.round(h * .55)), 6 + rnd(8), 1);
  for (let x = -4; x < w; x += 18) { const y = floor + rnd(4); dot('k', x, y - 1, 18, 20); dot('3', x + 1, y, 16, 20); dot('4', x + 1, y, 16, 1); }
  for (let x = 6; x < w; x += 16 + rnd(34)) for (let k = 0, n = 8 + rnd(20); k < n; k++) { dot('G', x + (k >> 2) % 2, floor - k, 3, 1); if (k % 5 === 1) dot('l', x - 1 + (k % 2) * 4, floor - k, 2, 1); }
  return c;
}
// Our land: a cold night with snow, or the same place on a warm evening
function night(w, h, warm) {
  const c = canvas(w, h), ctx = c.getContext('2d'), dot = brush(ctx), rnd = dice(23), ground = h - 48;
  if (warm) {
    [['V', 0], ['v', .3], ['P', .5], ['p', .66], ['q', .8]].forEach(([col, at]) => { const y = Math.round(ground * at); dot(col, 0, y, w, ground - y); if (y) for (let x = 0; x < w; x += 4) dot(col, x, y - 2, 2, 1); });
    paint(ctx, disc(34, 'Y', 'y', 'y', 'w'), w - 58, ground - 44);
  } else {
    dot('B', 0, 0, w, h); dot('1', 0, 0, w, Math.round(ground * .3)); for (let x = 0; x < w; x += 4) dot('1', x, Math.round(ground * .3) + 1, 2, 1);
    for (let i = 0; i < 70; i++) dot(i % 5 ? 'w' : 'y', rnd(w), rnd(ground - 20), 1, 1);
    paint(ctx, disc(22, 'a', 'w', 'e', 'i'), w - 52, 14);
  }
  for (let x = 0; x < w; x++) { const t = Math.round(14 + 8 * Math.sin(x / 23) + 4 * Math.sin(x / 9)); dot(warm ? 'V' : '2', x, ground - t, 1, t); }
  for (let x = -8; x < w; x += 19) { const y = ground - 21 - x * 7 % 6; tree(ctx, x, y, 26); if (!warm) for (const [a, b, n] of [[8, 1, 10], [5, 3, 15], [4, 4, 6]]) dot('w', x + a, y + b, n, 2); }
  dot('k', 0, ground - 1, w, 1); dot(warm ? 'G' : 'e', 0, ground, w, 48); dot(warm ? 'l' : 'w', 0, ground, w, 3);
  for (let i = 0; i < 60; i++) { const x = rnd(w), y = ground + 5 + rnd(42), n = 4 + rnd(9); warm ? dot(i % 3 ? 'l' : 'g', x, y, i % 3 ? 1 : 3, i % 3 ? 2 : 1) : dot(i % 3 ? 'w' : 'c', x, y, n, 1); }
  return c;
}
// The farm in the distance: rows of corn on the hills, and a fence. y: the line where the grass begins
function farmland(dot, w, y) {
  for (let x = 0; x < w; x++) { const t = Math.round(13 + 5 * Math.sin(x / 31 + 1)); dot('A', x, y - t, 1, t); dot('a', x, y - t, 1, 2); if (x % 7 < 2) dot('Y', x, y - t + 3, 1, t - 3); }
  dot('k', 0, y - 1, w, 1);
  for (const j of [9, 5]) { dot('k', 0, y - j - 1, w, 4); dot('t', 0, y - j, w, 2); }
  for (let x = 3; x < w; x += 22) { dot('k', x, y - 14, 6, 15); dot('t', x + 1, y - 13, 4, 14); dot('N', x + 4, y - 13, 1, 14); }
}
// A scene of the farm, by day
function meadow(w, h) {
  const c = canvas(w, h), ctx = c.getContext('2d'), dot = brush(ctx), rnd = dice(41), ground = h - 48;
  sky(dot, w, ground); paint(ctx, disc(26, 'Y', 'y', 'y', 'w'), w - 52, 12);
  for (let x = 12; x < w - 60; x += 83) cloud(dot, x, 10 + x * 3 % 17);
  dot('l', 0, ground, w, 48); farmland(dot, w, ground);
  for (let i = 0; i < 60; i++) { const x = rnd(w), y = ground + 4 + rnd(42); i % 6 ? dot('G', x, y, 1, 2) : (dot('w', x, y, 3, 1), dot('w', x + 1, y - 1, 1, 3), dot('y', x + 1, y)); }
  return c;
}
// The map of level 1: dark snow, a path from place to place, and light around each place that is not dark.
// spots: [x, y, light] in pixels of this picture, light: 0 dark, 1 the next one, 2 done. farm: the map of the farm, always by day
function field(w, h, spots, farm) {
  const c = canvas(w, h), ctx = c.getContext('2d'), dot = brush(ctx), rnd = dice(31), top = 46, day = farm || spots.at(-1)[2] === 2;   // the light is back after the last door
  dot(day ? 'c' : '1', 0, 0, w, h); if (!day) for (let i = 0; i < 60; i++) dot(i % 5 ? 'w' : 'y', rnd(w), rnd(top - 14), 1, 1);
  paint(ctx, day ? disc(18, 'Y', 'y', 'y', 'w') : disc(18, 'a', 'w', 'e', 'i'), Math.round(w / 2) - 9, 5);
  if (farm) farmland(dot, w, top); else for (let x = -8; x < w; x += 17) paint(ctx, disc(22, 'k', 'g', day ? 'G' : '1', day ? 'l' : 'g'), x, top - 15 - x * 7 % 5);
  dot('k', 0, top - 1, w, 1);
  const light = (x, y) => Math.min(9, ...spots.filter(s => s[2]).map(([a, b]) => Math.hypot((x - a) / 40, (y - b + 8) / 25)));
  for (let y = top; y < h; y++) for (let x = 0; x < w; x++) { const d = light(x, y); dot(day ? (d < 1 ? 'l' : d < 1.3 && (x + y) % 2 ? 'l' : 'g') : d < .7 ? 'w' : d < 1 ? 'e' : d < 1.2 ? 'c' : d < 1.3 && (x + y) % 2 ? 'b' : 'B', x, y); }
  for (let i = 0; i < 90; i++) { const x = rnd(w), y = top + 3 + rnd(h - top); if (light(x, y) > 1.35) dot(day ? (i % 3 ? 'G' : 'l') : i % 3 ? '2' : 'b', x, y, 3 + rnd(7), 1); }
  spots.slice(1).forEach(([x2, y2], i) => { const [x1, y1] = spots[i]; for (let k = 0; k < 60; k += 5) { const x = Math.round(x1 + (x2 - x1) * k / 60), y = Math.round(y1 + (y2 - y1) * k / 60 + 5 * Math.sin(k / 60 * Math.PI)); dot(day || light(x, y) < 1.2 ? 'N' : '4', x - 2, y, 4, 2); } });
  return c;
}
// The sky beside the tower, for the letters game
function shore(w, h) {
  const c = canvas(w, h), ctx = c.getContext('2d'), dot = brush(ctx), sea = h - 110;
  sky(dot, w, sea);
  for (let x = 20; x < w; x += 97) cloud(dot, x, 8 + x % 23);
  for (let x = -8; x < w; x += 15) tree(ctx, x, sea - 14 - x * 7 % 9, 24);
  paint(ctx, TOWER, 22, sea - 43); paint(ctx, TOWER, w - 52, sea - 43);
  dot('k', 0, sea - 1, w, 1); dot('D', 0, sea, w, h);
  for (let x = 0; x < w; x += 9) dot('c', x, sea + 1 + x % 2, 5, 1);
  return c;
}
// Is this point of the 340x170 box inside the coast? rx, ry: half the width and the height of the land, 148 and 52 at the water.
function coast(x, y, rx, ry) {
  const a = Math.atan2(y - 108, x - 170), k = 1 + .035 * Math.sin(a * 5) + .02 * Math.sin(a * 11 + 1);
  return Math.hypot((x - 170) / rx, (y - 108) / ry) < k;
}
// The feet of a hero can stand here: on the land, in front of the trees.
const land = (x, y) => coast(x, y, 142, 47) && y > 68 + ((x - 173) / 150) ** 2 * 34;
// The left hand from above, on the keys of #board. key: the key to press now, its finger is yellow and points there.
function hand(key) {
  const at = {KeyA:[36, 51], KeyS:[62, 51], KeyW:[56, 25], KeyD:[88, 51], Space:[110, 94]}, m = at[key === 'KeyW' ? 'KeyW' : 'KeyS'];
  const bones = [[12, 66, 36, 98, 7], [...at.KeyA, 48, 92, 8, 'KeyA'], [...m, 62, 90, 8, 'KeyW KeyS'], [...at.KeyD, 77, 94, 8, 'KeyD'], [...at.Space, 76, 116, 8, 'Space'], [54, 108, 66, 112, 22], [58, 118, 58, 150, 17]];
  return Array.from({length:130}, (_, y) => Array.from({length:124}, (_, x) => {
    let near = 99, c = '.';
    for (const [a, b, p, q, r, keys] of bones) {
      const k = Math.max(0, Math.min(1, ((x - a) * (p - a) + (y - b) * (q - b)) / ((p - a) ** 2 + (q - b) ** 2))), d = Math.hypot(x - a - k * (p - a), y - b - k * (q - b)) - r;
      if (d < near) { near = d; c = keys && key && keys.includes(key) && k < .75 ? (k < .12 ? 'w' : 'y') : k < .1 && keys ? 'q' : 's'; }
    }
    return near > 0 ? '.' : near > -1.6 ? 'k' : c;
  }).join(''));
}
// One colour for each finger, from the left little finger to the right one, then the thumbs
const HUES = ['#f78fb3', '#f0921a', '#ffd433', '#7ccb4a', '#86cdf5', '#b79be0', '#5fd3b5', '#f0706a', '#c3c0cc'];
// Both hands from above, over the drawn keyboard of the letters game (DECK, 300x110). A finger goes to its key and stays there.
function twoHands(ctx) {
  const KNUCKLE = [[62, 86], [72, 80], [84, 78], [96, 82], [186, 82], [198, 78], [210, 80], [220, 86], [98, 98], [184, 98]];
  const HOMES = [[42, 39], [64, 38], [86, 38], [108, 39], [174, 39], [196, 38], [218, 38], [240, 39], [126, 72], [156, 72]];
  const tip = HOMES.map(p => [...p, 0]), rgb = HUES.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
  let goal = HOMES, busy = [], low = [0, 0], sink = [0, 0], fast = 14, old;
  const place = codes => {
    goal = HOMES.map(p => [...p]); busy = [];
    for (const c of codes) {
      const d = DECK.find(d => d.code === c), f = c === 'Space' ? 8 : d.f;
      goal[f] = [c === 'ShiftLeft' ? 30 : c === 'ShiftRight' ? 270 : f === 8 ? 126 : d.x + 10, f === 8 ? 70 : d.y + 13]; busy.push(f);
    }
  };
  function draw() {
    const image = ctx.createImageData(300, 110), out = image.data;
    for (const right of [0, 1]) {
      const dy = sink[right], m = right ? x => 282 - x : x => x, bones = [];
      for (const f of right ? [4, 5, 6, 7, 9] : [0, 1, 2, 3, 8]) bones.push([tip[f][0], tip[f][1] + dy, KNUCKLE[f][0], KNUCKLE[f][1] + dy, f > 7 ? 6 : 5, f]);
      bones.push([m(72), 92 + dy, m(88), 92 + dy, 15, -1], [m(78), 104 + dy, m(76), 130 + dy, 15, -1]);
      for (let y = 0; y < 110; y++) for (let x = right ? 130 : 0; x < (right ? 300 : 170); x++) {
        let near = 99, f = -1, along = 1;
        for (const [a, b, p, q, r, n] of bones) {
          const k = Math.max(0, Math.min(1, ((x - a) * (p - a) + (y - b) * (q - b)) / ((p - a) ** 2 + (q - b) ** 2))), d = Math.hypot(x - a - k * (p - a), y - b - k * (q - b)) - r;
          if (d < near) { near = d; f = n; along = k; }
        }
        if (near > 0) continue;
        const o = (y * 300 + x) * 4, on = busy.includes(f), edge = near > -1.3, c = edge ? [27, 20, 38] : f >= 0 && along < (on ? .8 : .12) ? rgb[Math.min(f, 8)] : [246, 205, 160];
        out[o] = c[0]; out[o + 1] = c[1]; out[o + 2] = c[2]; out[o + 3] = edge || on || y > 79 ? 255 : 205;  // the keys shine through the fingers
      }
    }
    ctx.putImageData(image, 0, 0);
  }
  return {
    // The fingers go to these keys, the others go home.
    reach(codes) { place(codes); low = [0, 0]; fast = 14; },
    // The way once more, slowly: from the home key to the right one
    show(codes) { place(codes); for (const f of busy) { tip[f][0] = HOMES[f][0]; tip[f][1] = HOMES[f][1]; } fast = 5; },
    // Waiting for F and J: a hand lies on the keys when its key is down
    rest(f, j) { low = [f ? 0 : 12, j ? 0 : 12]; },
    move(dt) {
      const k = Math.min(1, dt * fast);
      tip.forEach((t, f) => { for (const a of [0, 1]) t[a] += (goal[f][a] - t[a]) * k; });
      sink = sink.map((s, h) => s + (low[h] - s) * k);
      const now = [...tip.map(t => [Math.round(t[0]), Math.round(t[1])]), sink.map(Math.round), busy].join();
      if (now !== old) { old = now; draw(); }
    }};
}
// The island. The middle 340x170 pixels hold everything, the sky and the sea go on around it. f = 0 or 1, for the waves.
function island(w, h, ox, oy, f) {
  const c = canvas(w, h), ctx = c.getContext('2d'), dot = brush(ctx), rnd = dice(5), sea = oy + 58;
  sky(dot, w, sea);
  paint(ctx, disc(24, 'Y', 'y', 'y', 'y'), ox + 60, oy + 26);
  cloud(dot, ox + 104, oy + 8); cloud(dot, ox + 292, oy + 32); cloud(dot, ox - 14, oy + 38); cloud(dot, ox + 238, oy + 4);
  for (let x = 0; x < w; x++) { const t = Math.round(5 + 4 * Math.sin(x / 17) + 3 * Math.sin(x / 7)); if (t > 4) dot('4', x, sea - t + 3, 1, t); }
  dot('C', 0, sea, w, h); dot('D', 0, oy + 128, w, h);
  for (let x = 0; x < w; x += 5) dot('D', x + rnd(2), oy + 126, 3, 1);
  dot('e', 0, sea, w, 1);
  for (let i = 0; i < 90; i++) dot(i % 3 ? 'c' : 'w', rnd(w) + f * 2, sea + 3 + rnd(h - sea), 3 + rnd(5), 1);
  const cy = oy + 108, inside = (x, y, rx, ry) => coast(x - ox, y - oy, rx, ry);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (inside(x, y, 148, 52)) dot(!inside(x, y, 147, 51) ? 'k' : 'a', x, y);
    else if (y > cy && inside(x, y - 5, 148, 52)) dot(inside(x, y - 4, 148, 52) ? 'A' : 'k', x, y);
    else if (inside(x, y - (y > cy ? 5 : 0), 152 + f, 54 + f)) dot('e', x, y);
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (inside(x, y, 136, 44)) dot(inside(x, y + 2, 136, 44) ? 'G' : 'g', x, y);
  for (let i = 0; i < 16; i++) { const x = 26 + i * 18, back = Math.abs(x - 161) / 150; tree(ctx, ox + x, oy + 44 + Math.round(back * back * 34) + i * 5 % 6, 22 + i % 3 * 3); }
  const path = (x1, y1, x2, y2) => { for (let k = 0; k <= 60; k++) { const x = Math.round(ox + x1 + (x2 - x1) * k / 60), y = Math.round(oy + y1 + (y2 - y1) * k / 60); dot('A', x - 4, y - 1, 9, 4); dot('a', x - 4, y - 2, 9, 4); } };
  path(170, 82, 170, 128); path(170, 118, 80, 112); path(170, 118, 262, 122); path(172, 100, 265, 88);
  for (let i = 0; i < 150; i++) {
    const x = ox + 30 + rnd(280), y = oy + 76 + rnd(72);
    if (!inside(x, y, 130, 40) || ctx.getImageData(x, y, 1, 1).data[0] !== 0x2f) continue;
    if (i % 6) { dot('l', x, y, 1, 2); dot('g', x + 1, y + 1); } else { dot('rwyp'[i % 4], x, y - 1, 3, 1); dot('rwyp'[i % 4], x + 1, y - 2, 1, 3); dot('Y', x + 1, y - 1); }
  }
  for (const [x, y, s] of [[32, 102, 9], [42, 107, 6], [292, 104, 9], [284, 109, 6], [128, 118, 6], [222, 112, 7]]) { dot('k', ox + x, oy + y, s + 2, s + 1); dot('4', ox + x + 1, oy + y + 1, s, s - 1); dot('5', ox + x + 1, oy + y + 1, s, 1); dot('3', ox + x + s - 1, oy + y + 2, 2, s - 2); dot('G', ox + x, oy + y + s, 3, 1); }
  return c;
}

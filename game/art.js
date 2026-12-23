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
// One picture of a hero. pose: idle, down (breathes out), blink, cheer, jump, five (the hand to the other hero is up), left and right (that foot is up)
function hero(who, outfit, glasses, pose) {
  const o = OUTFITS[who][outfit], five = pose === 'five', cheer = pose === 'cheer' || pose === 'jump' || five, to = grid(HERO_W, HERO_H);
  const X = 8, y = pose === 'jump' ? 1 : 4, head = y + (pose === 'down' ? 1 : 0), body = rows(o.body);
  if (pose === 'left' || pose === 'right') for (const j of [11, 12, 13]) {
    const up = body[j + 1] || '.'.repeat(24);
    body[j] = pose === 'left' ? up.slice(0, 12) + body[j].slice(12) : body[j].slice(0, 12) + up.slice(12);
  }
  if (o.bag) put(to, BAG, X, y + 21, o.bag);
  put(to, cheer ? body.map((r, j) => {
    if (j < 1 || j > 8) return r;
    const cut = who ? r.slice(0, 17) + '.'.repeat(7) : r;   // the first player keeps one arm down
    return (five && who ? r.slice(0, 8) : '.'.repeat(7) + (r[7] === '.' ? '.' : 'k')) + cut.slice(8, 16) + (who ? (r[16] === '.' ? '.' : 'k') : r[16]) + cut.slice(17);
  }) : body, X, y + 20);
  put(to, HEAD[who], X, head, {m:'R'});
  if (cheer) { for (let j = 13; j < 18; j++) for (let i = 5; i < 19; i++) if ('kwmsqd'.includes(to[head + j][X + i])) to[head + j][X + i] = 's'; put(to, HAPPY, X + 4, head + 13, {m:'R'}); put(to, ['qq........qq'], X + 6, head + 16); }
  if (pose === 'blink') put(to, ['ss......ss', 'ss......ss', 'kk......kk'], X + 7, head + 13);
  if (pose === 'blink' && who) put(to, ['s..........s'], X + 6, head + 13);
  if (glasses) put(to, GLASSES, X, head + 12, {X:who ? 'P' : 'k'});
  if (cheer) {
    const arm = {S:o.arm};
    if (!five || !who) { put(to, SHOULDER, 5, y + 20, arm); put(to, who || five ? HAND : PEACE, 1, y + 11, arm); }
    if (who) { put(to, mirror(SHOULDER), HERO_W - 16, y + 20, arm); put(to, mirror(HAND), HERO_W - 9, y + 11, arm); }
  }
  if (who) put(to, BRAID, X + 18, head + 16);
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
const heroPx = (who, look, pose = 'idle') => px(`hero${who}${look.o}${+look.g}${pose}`, 'hero ' + pose, () =>
  (pose === 'five' ? ['five'] : pose === 'cheer' ? ['cheer', 'jump'] : pose === 'step' ? ['left', 'down', 'right', 'down'] : ['idle', 'idle', 'down', 'down', 'idle', 'blink', 'down', 'down']).map(f => hero(who, look.o, look.g, f)));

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

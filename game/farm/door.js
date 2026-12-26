// The door of the farm. How a scene is made: the top of a.js
(() => {
const barn = open => draw(58, 50, dot => {
  for (let y = 0; y < 50; y++) { const half = y < 9 ? 10 + y : y < 20 ? 19 + Math.round((y - 9) * .8) : 27; dot('k', 29 - half, y, half * 2); if (y && y < 49) dot(y % 6 ? 'r' : 'R', 30 - half, y, half * 2 - 2); if (y > 1 && y < 20) { dot('w', 30 - half, y, 2); dot('w', 26 + half, y, 2); } }
  dot('k', 23, 8, 12, 9); dot('a', 24, 9, 10, 7); dot('A', 24, 13, 10, 3);
  dot('w', 13, 21, 32, 29); dot('k', 15, 23, 28, 27);
  if (open) { dot('y', 16, 24, 26, 9); dot('a', 16, 33, 26, 9); dot('w', 16, 42, 26, 8); return; }
  for (const x of [16, 30]) { dot('N', x, 24, 12, 26); for (let i = 0; i < 26; i++) { const a = Math.floor(i * 11 / 25); dot('w', x + a, 24 + i, 2, 1); dot('w', x + 10 - a, 24 + i, 2, 1); } dot('w', x, 24, 12, 2); dot('w', x, 48, 12, 2); }
  dot('k', 26, 35, 6, 6); dot('y', 27, 36, 4, 4);
});
SPRITES['door-barn'] = barn(false); SPRITES['door-open'] = barn(true);
farmScene('door', {   // a stand-in: each child types one word of the farm from memory
  name:'اَلْبَابُ', art:['door-barn', 'door-open'], words:[], tune:'door',
  LINES:{'door-start':'اِفْتَحُوا بَابَ الْمَزْرَعَةِ!', 'door-done':'اِنْفَتَحَ الْبَابُ!'},
  async play({put, heroes, sparks, tell, told, said, wait, recall, sign, step, win, first}) {
    const door = put(0, 0, px('door-barn'), 'actor', 2), words = mix(farmWords()).slice(0, 2);
    tell('door-start'); await told();
    for (const [k, word] of words.entries()) { sign.hidden = false; await recall(word, k ? 1 - first : first); step(k + 1, words.length + 1); sign.hidden = true; }
    door.innerHTML = px('door-open'); sfx('door'); sfx('win'); sparks(0, -20, 14); heroes('cheer'); tell('door-done'); await Promise.all([said(), wait(2500)]);
    step(1, 1); await wait(600); win();
  }
});
})();

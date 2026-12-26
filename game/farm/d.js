// Scene D of the farm. How a scene is made: the top of a.js
(() => {
SPRITES['d-fox'] = draw(38, 28, dot => {
  put2(dot, puffs(18, 14, [[5, 7, 4], [9, 6, 4], [13, 5, 4]], 'k', 'Y', 'A', 'Y'), 21, 5); dot('w', 34, 8, 3, 4);
  for (const x of [11, 16, 21, 26]) { dot('k', x, 19, 4, 9); dot('2', x + 1, 20, 2, 7); }
  dot('k', 9, 10, 22, 12); dot('Y', 10, 11, 20, 10); dot('w', 12, 18, 14, 3);
  for (const x of [1, 11]) for (let y = 0; y < 6; y++) { dot('k', x + 2 - (y >> 1), y, 2 + 2 * (y >> 1), 1); if (y > 1) dot('Y', x + 3 - (y >> 1), y, 2 * (y >> 1), 1); }
  dot('k', 0, 5, 17, 11); dot('Y', 1, 6, 15, 6); dot('w', 1, 12, 15, 3); dot('k', 3, 15, 11, 3); dot('w', 4, 15, 9, 2); for (const x of [4, 11]) dot('k', x, 9, 2, 2); dot('k', 7, 13, 3, 2);
});
farmScene('d', {   // a stand-in: one word, no puzzle
  name:'اَلنَّهْرُ', art:['d-fox', 'd-fox'], words:['fox'],
  THINGS:{fox:'🦊'}, SHOWN:{fox:'d-fox'},
  ARABIC:{fox:'ثَعْلَب', 'I see a fox':'أَرَى ثَعْلَبًا'},
  LINES:{'d-start':'هَيَّا نَعْبُرُ النَّهْرَ!', 'd-done':'عَبَرْنَا النَّهْرَ!'},
  BUBBLES:{'d-boast':'لَنْ تَعْبُرُوا أَبَدًا!'},
  SAY:['I see a fox'],
  set({put}) { put(0, 0, px('d-fox'), 'actor', 2); }
});
})();

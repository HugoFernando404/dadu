export default {
  id: 'manga',
  num: '10',
  name: 'Manga',
  sound: {
    playClick(sfx) {
      sfx.tone(240, 'triangle', 0.07, 0.15);
    },
    playTick(sfx) {
      sfx.tone(200 + Math.random() * 220, 'sawtooth', 0.05, 0.09);
    },
    playResult(sfx, tier) {
      sfx.tone(140, 'sawtooth', 0.22, 0.16);
      if (tier === 'crit-hit') {
        [440, 554.37, 659.25, 880].forEach((f, i) => sfx.tone(f, 'triangle', 0.16, 0.12, i * 0.05));
      }
    }
  }
};

export default {
  id: 'terminal',
  num: '03',
  name: 'Terminal',
  sound: {
    playClick(sfx) {
      sfx.tone(1100, 'square', 0.04, 0.06);
    },
    playTick(sfx) {
      sfx.tone(900 + Math.random() * 500, 'square', 0.03, 0.05);
    },
    playResult(sfx, tier) {
      if (tier === 'crit-hit') {
        [1200, 1600, 2000].forEach((f, i) => sfx.tone(f, 'square', 0.08, 0.07, i * 0.06));
      } else if (tier === 'crit-miss') {
        sfx.tone(180, 'sawtooth', 0.35, 0.1);
      } else {
        sfx.tone(1000, 'square', 0.09, 0.07);
      }
    }
  }
};

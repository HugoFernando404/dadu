export default {
  id: 'aurora-gradient',
  num: '08',
  name: 'Aurora Gradient',
  sound: {
    playClick(sfx) {
      sfx.tone(520, 'sine', 0.08, 0.1);
    },
    playTick(sfx) {
      sfx.tone(420 + Math.random() * 320, 'sine', 0.06, 0.08);
    },
    playResult(sfx, tier) {
      if (tier === 'crit-hit') {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => sfx.tone(f, 'sine', 0.25, 0.12, i * 0.07));
      } else if (tier === 'crit-miss') {
        [311.13, 277.18, 220].forEach((f, i) => sfx.tone(f, 'triangle', 0.22, 0.11, i * 0.08));
      } else {
        sfx.tone(523.25, 'sine', 0.16, 0.11);
        sfx.tone(659.25, 'sine', 0.2, 0.11, 0.06);
      }
    }
  }
};

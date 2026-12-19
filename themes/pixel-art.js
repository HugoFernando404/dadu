export default {
  id: 'pixel-art',
  num: '07',
  name: 'Pixel Art',
  sound: {
    playClick(sfx) {
      sfx.tone(660, 'square', 0.06, 0.08);
    },
    playTick(sfx) {
      sfx.tone(300 + Math.random() * 420, 'square', 0.05, 0.07);
    },
    playResult(sfx, tier) {
      if (tier === 'crit-hit') {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => sfx.tone(f, 'square', 0.14, 0.1, i * 0.07));
      } else if (tier === 'crit-miss') {
        [240, 190, 140].forEach((f, i) => sfx.tone(f, 'sawtooth', 0.16, 0.1, i * 0.09));
      } else {
        sfx.tone(587.33, 'square', 0.12, 0.09);
      }
    }
  }
};

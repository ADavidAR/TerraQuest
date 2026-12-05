export function elevationGain(samples) {
  if (!samples || samples.length < 2) return null;
  let gain = 0;
  for (let i = 1; i < samples.length; i++) {
    gain += Math.max(0, samples[i][1] - samples[i - 1][1]);
  }
  return Math.round(gain);
}

export function distanceTicks(total) {
  if (!Number.isFinite(total) || total <= 0) return [];
  const target = total / 4;
  const power = 10 ** Math.floor(Math.log10(target));
  const step = [1, 2, 5, 10].find((factor) => factor * power >= target) * power;
  return Array.from({length: Math.floor(total / step) + 1}, (_, i) => i * step);
}

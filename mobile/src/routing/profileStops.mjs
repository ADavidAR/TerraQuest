// Sustituto local del cálculo de puntos de interés del backend.
export function profileStops(samples = []) {
  if (samples.length < 2) return [];
  const last = samples.length - 1;
  let highest = 0;
  let lowest = 0;
  for (let i = 1; i <= last; i++) {
    if (samples[i][1] > samples[highest][1]) highest = i;
    if (samples[i][1] < samples[lowest][1]) lowest = i;
  }
  const stops = [{ name: "Salida", meters: samples[0][0] }];
  for (const [index, name] of [[highest, "Cota máxima"], [lowest, "Cota mínima"]].sort((a,b) => a[0]-b[0])) {
    if (index > 0 && index < last) stops.push({ name, meters: samples[index][0] });
  }
  stops.push({ name: "Llegada", meters: samples[last][0] });
  return stops;
}

import { profileStops } from "../../backend-local/profileStops.mjs";
import { request, engine } from "./route.js";

export function distances(coords) {
  const meters = [0];
  for (let i = 1; i < coords.length; i++) {
    const [lon, lat] = coords[i], [x, y] = coords[i - 1];
    const east = ((lon - x + 540) % 360 - 180) * Math.cos((lat + y) * Math.PI / 360);
    meters.push(meters[i - 1] + Math.hypot(east, lat - y) * 111195);
  }
  return meters;
}

export async function elevationProfile(coords) {
  const meters = distances(coords);
  const total = meters[meters.length - 1];
  if (!total) throw new Error("El trazado no tiene longitud.");
  const steps = Math.min(120, Math.max(2, Math.ceil(total / 30)));
  let end = 1;
  const shape = Array.from({ length: steps + 1 }, (_, i) => {
    const d = total * i / steps;
    while (end < coords.length - 1 && meters[end] < d) end++;
    const f = (d - meters[end - 1]) / (meters[end] - meters[end - 1] || 1);
    const [x, y] = coords[end - 1], [lon, lat] = coords[end];
    return { lon: x + (lon - x) * f, lat: y + (lat - y) * f };
  });
  const { height } = await request(engine + "/height", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ shape }),
  });
  if (!Array.isArray(height) || height.length !== shape.length || !height.every(Number.isFinite))
    throw new Error("Faltan datos de elevación para este trazado.");
  return height.map((h, i) => [total * i / steps, h]);
}

export async function calculateProfile(coordinates) {
  const elevation = await elevationProfile(coordinates);
  return { elevation, interestStops: profileStops(elevation) };
}

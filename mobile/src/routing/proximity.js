import { isPosition } from "./route.js";

const radians = Math.PI / 180;
const earthRadius = 6371008.8;
export const routeRadiusMeters = 100;
export const maxFixAgeMs = 60000;

export function currentRoutePosition(coords, age, geometry) {
  if (
    !(age >= 0 && age < maxFixAgeMs) ||
    !Number.isFinite(coords?.accuracy) ||
    coords.accuracy < 0 ||
    coords.accuracy > routeRadiusMeters
  )
    return null;
  const point = [coords.longitude, coords.latitude];
  return nearRoute(point, geometry) ? point : null;
}

// Proyección local en metros sobre cada tramo corto del sendero.
function longitudeDelta(a, b) {
  return ((a - b + 540) % 360) - 180;
}

export function nearRoute(position, geometry) {
  if (!isPosition(position) || geometry?.type !== "LineString") return false;
  const line = geometry.coordinates;
  if (!Array.isArray(line)) return false;
  const metersPerDegree = earthRadius * radians;
  const east = metersPerDegree * Math.cos(position[1] * radians);
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1],
      b = line[i];
    if (!isPosition(a) || !isPosition(b)) continue;
    const x = longitudeDelta(position[0], a[0]) * east;
    const y = (position[1] - a[1]) * metersPerDegree;
    const dx = longitudeDelta(b[0], a[0]) * east;
    const dy = (b[1] - a[1]) * metersPerDegree;
    const lengthSquared = dx * dx + dy * dy;
    const t = lengthSquared
      ? Math.max(0, Math.min(1, (x * dx + y * dy) / lengthSquared))
      : 0;
    if (Math.hypot(x - t * dx, y - t * dy) <= routeRadiusMeters) return true;
  }
  return false;
}

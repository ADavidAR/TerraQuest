import { profileStops } from "../../backend-local/profileStops.mjs";
import polyline from "@mapbox/polyline";

export const engine =
  process.env.EXPO_PUBLIC_VALHALLA_URL?.replace(/\/+$/, "") ||
  "https://valhalla1.openstreetmap.de";
export const api = process.env.EXPO_PUBLIC_ROUTE_API_URL?.replace(/\/+$/, "");

export function isPosition(p) {
  return (
    Array.isArray(p) &&
    Number.isFinite(p[0]) &&
    Number.isFinite(p[1]) &&
    Math.abs(p[0]) <= 180 &&
    Math.abs(p[1]) <= 90
  );
}
export function bounds(points) {
  return points.reduce(
    ([w, s, e, n], [x, y]) => [
      Math.min(w, x),
      Math.min(s, y),
      Math.max(e, x),
      Math.max(n, y),
    ],
    [180, 90, -180, -90],
  );
}
export async function request(url, options) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25000);
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    if (!response.ok)
      throw new Error("El servicio respondió con HTTP " + response.status);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}
export function routeFromTrip(trip) {
  if (
    !Array.isArray(trip?.legs) ||
    !trip.legs.length ||
    !Number.isFinite(trip.summary?.length) ||
    trip.summary.length < 0 ||
    !Number.isFinite(trip.summary?.time) ||
    trip.summary.time < 0
  )
    throw new Error("Valhalla no devolvió un recorrido válido.");
  const coordinates = [],
    maneuvers = [],
    waypointIndices = [0],
    waypoints = [];
  for (const leg of trip.legs) {
    if (typeof leg.shape !== "string")
      throw new Error("Falta la geometría de un tramo.");
    const part = polyline.decode(leg.shape, 6).map(([lat, lon]) => [lon, lat]);
    if (part.length < 2 || !part.every(isPosition))
      throw new Error("Geometría inválida.");
    if (!waypoints.length) waypoints.push(part[0]);
    waypoints.push(part[part.length - 1]);
    const last = coordinates[coordinates.length - 1];
    if (last && last[0] === part[0][0] && last[1] === part[0][1]) part.shift();
    for (const position of part) coordinates.push(position);
    waypointIndices.push(coordinates.length - 1);
    for (const turn of leg.maneuvers || [])
      if (turn.instruction) maneuvers.push(turn.instruction);
  }
  return {
    geometry: { type: "LineString", coordinates },
    waypoints,
    waypointIndices,
    km: trip.summary.length,
    seconds: trip.summary.time,
    maneuvers,
  };
}
export async function calculate(points) {
  if (points.length < 2 || !points.every(isPosition))
    throw new Error("Selecciona origen y destino en el mapa.");
  const result = await request(engine + "/route", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      locations: points.map(([lon, lat]) => ({ lon, lat, type: "break" })),
      costing: "pedestrian",
      shape_format: "polyline6",
      directions_options: { units: "kilometers", language: "es-ES" },
    }),
  });
  const route = routeFromTrip(result.trip);
  if (!route.km || route.waypoints.length !== points.length)
    throw new Error(
      "Selecciona puntos distintos conectados por caminos peatonales.",
    );
  points.forEach(([lon, lat], index) => {
    const [x, y] = route.waypoints[index];
    const east =
      (((x - lon + 540) % 360) - 180) * Math.cos((lat * Math.PI) / 180);
    if (Math.hypot(east, y - lat) * 111195 > 100)
      throw new Error(
        "Mueve el punto " +
          (index + 1) +
          " a menos de 100 m de un camino peatonal conectado.",
      );
  });
  return route;
}
export function toFeature(route) {
  const { id, name, description, level, km, seconds, maneuvers, waypoints } =
    route;
  return {
    type: "Feature",
    id,
    geometry: route.geometry,
    properties: {
      name,
      description,
      level,
      km,
      seconds,
      maneuvers,
      waypoints,
      checkpoints: route.checkpoints || [],
      interestStops: profileStops(route.elevation),
      elevation: route.elevation || [],
      ...(route.offlinePackageId && {
        offlinePackageId: route.offlinePackageId,
      }),
    },
  };
}
export function fromFeature(f) {
  if (
    !f?.id ||
    f.geometry?.type !== "LineString" ||
    !Array.isArray(f.geometry.coordinates) ||
    f.geometry.coordinates.length < 2 ||
    !f.geometry.coordinates.every(isPosition)
  )
    throw new Error("La ruta guardada tiene una geometría inválida.");
  const { name, description, level, km, seconds, maneuvers, waypoints } = f.properties;
  const elevation = (f.properties.elevation || []).filter((p) =>
    Array.isArray(p) && p.length === 2 && p.every(Number.isFinite));
  return {
    id: String(f.id),
    offlinePackageId: f.properties.offlinePackageId,
    name,
    description,
    level,
    km,
    seconds,
    time: Math.max(1, Math.round(seconds / 60)) + " min",
    place: "Ruta planificada",
    geometry: f.geometry,
    maneuvers: maneuvers || [],
    waypoints: waypoints || [],
    checkpoints: (f.properties.checkpoints || []).filter(isPosition),
    interestStops: profileStops(elevation),
    elevation,
  };
}

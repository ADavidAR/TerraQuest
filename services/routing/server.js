import { profileStops } from "../../mobile/backend-local/profileStops.mjs";
import { createHash, timingSafeEqual } from "node:crypto";
import http from "node:http";
import { Pool } from "pg";
if (!process.env.DATABASE_URL) throw new Error("Configura DATABASE_URL.");
const db = new Pool({ connectionString: process.env.DATABASE_URL });
function reply(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}
const position = (p) =>
  Array.isArray(p) &&
  p.length === 2 &&
  p.every(Number.isFinite) &&
  Math.abs(p[0]) <= 180 &&
  Math.abs(p[1]) <= 90;
function valid(f) {
  const p = f?.properties,
    g = f?.geometry;
  return (
    f?.type === "Feature" &&
    typeof f.id === "string" &&
    /^[\w-]{1,100}$/.test(f.id) &&
    g?.type === "LineString" &&
    Array.isArray(g.coordinates) &&
    g.coordinates.length >= 2 &&
    g.coordinates.every(position) &&
    typeof p?.name === "string" &&
    p.name.trim().length > 0 &&
    p.name.length <= 200 &&
    typeof p.description === "string" &&
    ["Fácil", "Moderado", "Difícil"].includes(p.level) &&
    Number.isFinite(p.km) &&
    p.km >= 0 &&
    Number.isFinite(p.seconds) &&
    p.seconds >= 0 &&
    Array.isArray(p.waypoints) &&
    p.waypoints.length >= 2 &&
    p.waypoints.every(position) &&
    (p.checkpoints === undefined || (Array.isArray(p.checkpoints) && p.checkpoints.every(position))) &&
    (p.interestStops === undefined || (Array.isArray(p.interestStops) && p.interestStops.every(
      (stop) => typeof stop?.name === "string" && Number.isFinite(stop.meters) && stop.meters >= 0
    ))) &&
    (p.elevation === undefined || (Array.isArray(p.elevation) && p.elevation.every(
      (sample, i) => Array.isArray(sample) && sample.length === 2 && sample.every(Number.isFinite)
        && (i === 0 ? sample[0] === 0 : sample[0] > p.elevation[i - 1][0])
    ))) &&
    Array.isArray(p.maneuvers) &&
    p.maneuvers.every((m) => typeof m === "string")
  );
}
const select =
  "SELECT json_build_object('type','Feature','id',id,'geometry',ST_AsGeoJSON(geom)::json,'properties',propiedades) AS feature FROM ruta_planificada";
const server = http.createServer(async (req, res) => {
  try {
    const path = new URL(req.url, "http://localhost").pathname;
    if (req.method === "GET" && path === "/routes") {
      const { rows } = await db.query(select + " ORDER BY creada_en DESC");
      return reply(res, 200, {
        type: "FeatureCollection",
        features: rows.map((r) => r.feature),
      });
    }
    if (req.method === "GET" && /^\/routes\/[\w-]+$/.test(path)) {
      const { rows } = await db.query(select + " WHERE id=$1", [path.slice(8)]);
      return reply(res, rows.length ? 200 : 404, rows[0]?.feature || {});
    }
    if (req.method !== "POST" || path !== "/routes") return reply(res, 404, {});
    // Verificador de la credencial de publicación del organizador del catálogo local.
    const token = /^Bearer ([0-9a-f]{64})$/.exec(req.headers.authorization || "")?.[1];
    if (!token) return reply(res, 401, { error: "Se requiere autenticación" });
    const verifier = Buffer.from("adc075d5cba6242a2228e4ccd6135e17f437f35ee6f05a96a523eb0c15941a36", "hex");
    if (!timingSafeEqual(createHash("sha256").update(token).digest(), verifier))
      return reply(res, 403, { error: "Se requiere el rol de organizador" });
    if (req.headers["content-type"]?.split(";")[0] !== "application/json")
      return reply(res, 415, {});
    const parts = [];
    let size = 0;
    for await (const part of req) {
      size += part.length;
      if (size > 2_000_000) return reply(res, 413, {});
      parts.push(part);
    }
    let f;
    try {
      f = JSON.parse(Buffer.concat(parts).toString());
    } catch {
      return reply(res, 400, {});
    }
    if (!valid(f))
      return reply(res, 422, { error: "GeoJSON o propiedades inválidas" });
    f.properties.interestStops = profileStops(f.properties.elevation);
    const args = [
      f.id,
      JSON.stringify(f.geometry),
      JSON.stringify(f.properties),
    ];
    const insert = await db.query(
      "INSERT INTO ruta_planificada(id,geom,propiedades) VALUES ($1,ST_SetSRID(ST_GeomFromGeoJSON($2::text),4326),$3::jsonb) ON CONFLICT DO NOTHING",
      args,
    );
    if (!insert.rowCount) {
      const same = await db.query(
        "SELECT 1 FROM ruta_planificada WHERE id=$1 AND ST_OrderingEquals(geom,ST_SetSRID(ST_GeomFromGeoJSON($2::text),4326)) AND propiedades=$3::jsonb",
        args,
      );
      if (!same.rowCount)
        return reply(res, 409, { error: "Identificador ocupado" });
    }
    return reply(res, insert.rowCount ? 201 : 200, { id: f.id });
  } catch (e) {
    console.error("Error del catálogo:", e.code || e.name);
    return reply(res, 500, { error: "Catálogo no disponible" });
  }
});
// Development service for a shared catalogue, reachable via adb reverse or an HTTPS proxy.
server.listen(Number(process.env.PORT || 4310), "127.0.0.1");

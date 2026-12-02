const { test } = require("node:test");
const assert = require("node:assert/strict");
const polyline = require("@mapbox/polyline");
test("combina tramos de Valhalla en orden GeoJSON con precisión 6", async () => {
  const { routeFromTrip, bounds } = await import("./route.js");
  const a = [14.123456, -88.654321],
    b = [14.25, -88.5],
    c = [14.32, -88.45];
  const trip = {
    summary: { length: 12.34, time: 1200 },
    legs: [
      [a, b],
      [b, c],
    ].map((part, i) => ({
      shape: polyline.encode(part, 6),
      maneuvers: [{ instruction: "Giro " + i }],
    })),
  };
  const r = routeFromTrip(trip);
  assert.deepEqual(
    r.geometry.coordinates,
    [a, b, c].map(([lat, lon]) => [lon, lat]),
  );
  assert.deepEqual(r.maneuvers, ["Giro 0", "Giro 1"]);
  assert.equal(r.seconds, 1200);
  assert.deepEqual(
    bounds(r.geometry.coordinates),
    [-88.654321, 14.123456, -88.45, 14.32],
  );
  assert.throws(() => routeFromTrip({ legs: [] }));
});

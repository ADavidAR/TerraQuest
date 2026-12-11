const test = require("node:test");
const assert = require("node:assert/strict");
const polyline = require("@mapbox/polyline");

test("las misiones avanzan por expedición, distancia y ruta específica", async () => {
  const { expeditionStats, missions } = await import("../lib/missions.js");
  const stats = expeditionStats([
    { trailId: "picacho", km: 4 },
    { trailId: "picacho", km: 6 },
  ]);
  assert.equal(stats.distinct, 1);
  assert.equal(stats.count, 2);
  assert.deepEqual(
    missions(stats).map((m) => m.value >= m.target),
    [true, false, true, true, false],
  );
  assert.ok(missions(expeditionStats([])).every((m) => m.value === 0));
});

test("el planificador ajusta todas las paradas y rechaza un camino lejano", async (t) => {
  const { calculate } = await import("./route.js");
  const points = [
    [-87.16, 14.08],
    [-87.161, 14.082],
    [-87.163, 14.083],
  ];
  const legs = points.slice(1).map((end, i) => ({
    shape: polyline.encode(
      [points[i], end].map(([lon, lat]) => [lat, lon]),
      6,
    ),
  }));
  t.mock.method(globalThis, "fetch", async (_, options) => {
    assert.equal(JSON.parse(options.body).costing, "pedestrian");
    return Response.json({
      trip: { legs, summary: { length: 0.6, time: 500 } },
    });
  });
  const route = await calculate(points);
  assert.deepEqual(route.waypoints, points);
  await assert.rejects(
    calculate([points[0], [-87.2, 14.082], points[2]]),
    /punto 2/,
  );
});

const test = require("node:test");
const assert = require("node:assert/strict");

test("el muestreo sigue el trazado y conserva la elevación cero", async (t) => {
  const { distances, elevationProfile } = await import("./elevation.js");
  const coords = [[-87, 14], [-87, 14.002], [-86.999, 14.002]];
  const meters = distances(coords);
  t.mock.method(globalThis, "fetch", async (_, options) => {
    const { shape } = JSON.parse(options.body);
    assert.deepEqual(shape[0], { lon: -87, lat: 14 });
    assert.deepEqual(shape.at(-1), { lon: -86.999, lat: 14.002 });
    assert.ok(shape.slice(1,-1).every(p => p.lon === -87 || p.lat === 14.002));
    return Response.json({ height: shape.map((_, i) => i) });
  });
  const samples = await elevationProfile(coords);
  assert.deepEqual(samples[0], [0, 0]);
  assert.equal(samples.at(-1)[0], meters.at(-1));
});

test("las paradas del diagrama y los checkpoints se conservan por separado", async () => {
  const { toFeature, fromFeature } = await import("./route.js");
  const coords = [[0,0],[0,1],[0,2]];
  const route = { id: "a", geometry: {type: "LineString", coordinates: coords},
    waypoints: coords, checkpoints: [coords[2]], interestStops: [{name:"Mirador",meters:100}],
    elevation: [[0,5],[200,50]] };
  const feature = toFeature(route);
  const saved = fromFeature(feature);
  for (const key of ["waypoints","checkpoints","interestStops","elevation"])
    assert.deepEqual(saved[key], route[key]);
  delete feature.properties.checkpoints;
  assert.deepEqual(fromFeature(feature).checkpoints, []);
});

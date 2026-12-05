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
  feature.properties.interestStops = route.interestStops; // Ruta antigua con una parada manual.
  const saved = fromFeature(feature);
  assert.deepEqual(saved.interestStops, [{name:"Salida",meters:0},{name:"Llegada",meters:200}]);
  for (const key of ["waypoints","checkpoints","elevation"])
    assert.deepEqual(saved[key], route[key]);
  delete feature.properties.checkpoints;
  assert.deepEqual(fromFeature(feature).checkpoints, []);
});

test("el sustituto local ordena las cotas interiores y evita duplicar extremos en rutas planas", async () => {
  const { profileStops } = await import("../../backend-local/profileStops.mjs");
  assert.deepEqual(profileStops([[0,20],[40,10],[80,50],[120,20]]), [
    {name:"Salida",meters:0}, {name:"Cota mínima",meters:40},
    {name:"Cota máxima",meters:80}, {name:"Llegada",meters:120},
  ]);
  assert.deepEqual(profileStops([[0,4],[5,4],[10,4]]).map(s => s.name), ["Salida","Llegada"]);
});

test("el ascenso suma cada subida y las marcas mantienen intervalos regulares", async () => {
  const { elevationGain, distanceTicks } = await import("./profileMetrics.mjs");
  assert.equal(elevationGain([[0,10],[10,30],[20,5],[30,25]]),40);
  assert.equal(elevationGain([[0,10],[10,0]]),0);
  assert.equal(elevationGain([]),null);
  assert.deepEqual(distanceTicks(420),[0,200,400]);
  assert.deepEqual(distanceTicks(6200),[0,2000,4000,6000]);
});

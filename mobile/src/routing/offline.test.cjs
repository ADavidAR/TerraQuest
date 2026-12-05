const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const { Buffer } = require("node:buffer");

test("mide al tramo y a los extremos, incluso con vértices repetidos", async () => {
  const { nearRoute, currentRoutePosition } = await import("./proximity.js");
  const line = {
    type: "LineString",
    coordinates: [
      [0, 0],
      [0, 0],
      [0.04, 0],
      [0.04, 0.04],
    ],
  };
  const degrees = (m) => m / ((6371008.8 * Math.PI) / 180);
  for (const m of [0, 99, 100, 101, 500]) {
    assert.equal(nearRoute([0.02, degrees(m)], line), m <= 100);
    assert.equal(nearRoute([0.04 + degrees(m), 0.02], line), m <= 100);
  }
  assert.equal(nearRoute([-degrees(101), 0], line), false);
  assert.equal(nearRoute([0.02, 0.02], line), false);
  assert.equal(nearRoute(null, line), false);
  assert.equal(nearRoute([0, 0], undefined), false);
  const fix = { longitude: 0.02, latitude: 0, accuracy: 5 };
  assert.deepEqual(currentRoutePosition(fix, 1200, line), [0.02, 0]);
  assert.equal(currentRoutePosition(fix, 60000, line), null);
  assert.equal(
    currentRoutePosition({ ...fix, accuracy: 800 }, 1200, line),
    null,
  );
});

test("el catálogo local funciona sin red y el adaptador HTTP verifica el mismo descriptor", async (t) => {
  const { resolvePackage } = await import("./offlinePackages.js");
  const { localTrails } = await import("../../backend-local/localTrails.js");
  const route = {
    id: "celaque",
    ...localTrails.celaque,
    geometry: { coordinates: localTrails.celaque.coordinates },
  };
  const fetch = t.mock.method(globalThis, "fetch", () => {
    throw Error("Petición inesperada");
  });
  const local = await resolvePackage(route);
  await resolvePackage(
    { ...route, offlinePackageId: undefined },
    { apiRoot: "https://api.test/api" },
  );
  assert.equal(fetch.mock.callCount(), 0);
  const bytes = Buffer.from(JSON.stringify(local.region));
  assert.equal(local.metadata.tamano_bytes, bytes.length);
  assert.equal(
    local.metadata.checksum,
    "sha256:" + createHash("sha256").update(bytes).digest("hex"),
  );
  const header = {
    ...local.metadata,
    url_descarga: "https://tiles.test/package.json",
  };
  const opts = { apiRoot: "https://api.test/api/", accessToken: "prueba" };
  let body = bytes;
  fetch.mock.mockImplementation(async (url, options) => {
    if (url === header.url_descarga) {
      assert.equal(options.headers, undefined);
      return new Response(body);
    }
    assert.equal(
      url,
      "https://api.test/api/offline-packages/" + route.offlinePackageId,
    );
    assert.equal(options.headers.Authorization, "Bearer prueba");
    return Response.json(header);
  });
  assert.deepEqual((await resolvePackage(route, opts)).region, local.region);
  body = Buffer.from("incorrecto");
  await assert.rejects(resolvePackage(route, opts), /no coincide/);
  header.tipo = "desconocido";
  await assert.rejects(resolvePackage(route, opts), /compatible/);
});

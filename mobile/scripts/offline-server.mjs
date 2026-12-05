import http from "node:http";
import { localTrails } from "../backend-local/localTrails.js";
import { localPackage } from "../src/routing/offlinePackages.js";

// El dispositivo Android puede llegar al servidor con adb reverse tcp:4311 tcp:4311.
const port = Number(process.env.PORT || 4311);
const root = "http://127.0.0.1:" + port;
const packages = Object.entries(localTrails).map(([id, trail]) => {
  const item = localPackage({
    id,
    ...trail,
    geometry: { coordinates: trail.coordinates },
  });
  item.metadata.url_descarga = root + "/files/" + trail.offlinePackageId;
  return item;
});
const server = http.createServer((req, res) => {
  const { pathname, searchParams } = new URL(req.url, root);
  let status = 200,
    data;
  if (req.method !== "GET") status = 405;
  else if (pathname === "/api/offline-packages") {
    const limit = Number(searchParams.get("limit") ?? 20);
    const offset = Number(searchParams.get("offset") ?? 0);
    if (
      !Number.isSafeInteger(offset) ||
      offset < 0 ||
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 100
    )
      status = 400;
    else
      data = {
        items: packages
          .map((p) => p.metadata)
          .sort((a, b) => a.id_paquete.localeCompare(b.id_paquete))
          .slice(offset, offset + limit),
        pagination: { limit, offset, total: packages.length },
      };
  } else {
    const match = /^\/(api\/offline-packages|files)\/([\w-]+)$/.exec(pathname);
    const item =
      match && packages.find((p) => p.metadata.id_paquete === match[2]);
    if (item) data = match[1] === "files" ? item.region : item.metadata;
    else status = 404;
  }
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data || { error: status }));
});
server.listen(port, "127.0.0.1", () =>
  console.log("Catálogo offline en " + root + "/api"),
);

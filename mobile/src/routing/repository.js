import storage from "../../backend-local/storage";
import { api, request, fromFeature, toFeature } from "./route";
const key = "terraquest.route-features.v1";
const downloads = "terraquest.offline-routes.v1";
let queue = Promise.resolve();
async function read(collection = key) {
  return JSON.parse((await storage.getItem(collection)) || "[]");
}
function merge(features, collection = key) {
  const write = queue.then(async () => {
    const indexed = new Map((await read(collection)).map((f) => [f.id, f]));
    features.forEach((f) => indexed.set(f.id, f));
    await storage.setItem(collection, JSON.stringify([...indexed.values()]));
  });
  queue = write.catch(() => {});
  return write;
}
export async function savedRoutes() {
  const [offline, catalog] = await Promise.all([read(downloads), read()]);
  const routes = new Map();
  for (const feature of [...offline, ...catalog]) {
    if (!feature.bundled) routes.set(feature.id, fromFeature(feature));
  }
  return [...routes.values()];
}
export async function savedPackage(route) {
  const feature = (await read(downloads)).find((item) => item.id === route.id);
  if (
    !feature ||
    JSON.stringify(feature.geometry) !== JSON.stringify(route.geometry)
  )
    return null;
  return feature.offlinePackage;
}
export function storePackage(route, descriptor) {
  return merge(
    [
      {
        ...toFeature(route),
        bundled: !!route.bundled,
        offlinePackage: descriptor,
      },
    ],
    downloads,
  );
}
export async function syncRoutes() {
  if (!api) return [];
  const data = await request(api + "/routes");
  const routes = data.features.map(fromFeature);
  await merge(data.features);
  return routes;
}
export async function saveRoute(route, shared, { isOrganizer, catalogToken } = {}) {
  if (!isOrganizer) throw new Error("Solo los organizadores pueden crear rutas.");
  const feature = toFeature(route);
  if (shared) {
    if (!api)
      throw new Error(
        "Configura EXPO_PUBLIC_ROUTE_API_URL para compartir rutas.",
      );
    if (!catalogToken) throw new Error("Inicia sesión como organizador para publicar.");
    await request(api + "/routes", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + catalogToken },
      body: JSON.stringify(feature),
    });
  }
  await merge([feature]);
}

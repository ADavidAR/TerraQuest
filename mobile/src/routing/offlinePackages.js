import { sha256 } from "@noble/hashes/sha256";
import { bytesToHex, utf8ToBytes } from "@noble/hashes/utils";
import { bounds } from "./route.js";

export const packageType = "maplibre-region-v1";
const checksum = (bytes) => "sha256:" + bytesToHex(sha256(bytes));

export function localPackage(route) {
  const [w, s, e, n] = bounds(route.geometry.coordinates);
  const region = {
    bounds: [
      Math.max(-180, w - 0.005),
      Math.max(-85, s - 0.005),
      Math.min(180, e + 0.005),
      Math.min(85, n + 0.005),
    ],
    minZoom: 10,
    maxZoom: 15,
  };
  const bytes = utf8ToBytes(JSON.stringify(region));
  // Las rutas privadas solo necesitan la región nativa en este dispositivo.
  const id = route.offlinePackageId || route.id;
  return {
    region,
    metadata: {
      id_paquete: id,
      tipo: packageType,
      version: "1",
      url_descarga: "local://offline-packages/" + encodeURIComponent(id),
      tamano_bytes: bytes.length,
      checksum: checksum(bytes),
      fecha_generacion: "2026-12-01T00:00:00Z",
    },
  };
}

async function responseFrom(url, options) {
  const response = await fetch(url, options);
  if (!response.ok)
    throw new Error(
      "Error al consultar el paquete (HTTP " + response.status + ").",
    );
  return response;
}

export async function resolvePackage(route, { apiRoot, accessToken } = {}) {
  if (!apiRoot || !route.offlinePackageId) return localPackage(route);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25000);
  try {
    const root = apiRoot.replace(/\/+$/, "");
    const options = { signal: controller.signal };
    const response = await responseFrom(
      root + "/offline-packages/" + encodeURIComponent(route.offlinePackageId),
      {
        ...options,
        headers: accessToken ? { Authorization: "Bearer " + accessToken } : {},
      },
    );
    const metadata = await response.json();
    if (
      metadata.id_paquete !== route.offlinePackageId ||
      metadata.tipo !== packageType ||
      !metadata.version ||
      !Number.isSafeInteger(metadata.tamano_bytes) ||
      metadata.tamano_bytes < 1 ||
      metadata.tamano_bytes > 65536 ||
      !/^sha256:[a-f0-9]{64}$/.test(metadata.checksum)
    )
      throw new Error("El paquete no contiene una región de mapa compatible.");
    const url = new URL(metadata.url_descarga);
    if (!["https:", "http:"].includes(url.protocol))
      throw new Error("URL de descarga inválida.");
    // La URL publicada puede ser firmada y pertenecer a un CDN.
    const file = await responseFrom(url.href, options);
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (
      bytes.length !== metadata.tamano_bytes ||
      checksum(bytes) !== metadata.checksum
    )
      throw new Error(
        "El contenido descargado no coincide con el paquete publicado.",
      );
    const region = JSON.parse(new TextDecoder().decode(bytes));
    const box = region?.bounds;
    const [w, s, e, n] = bounds(route.geometry.coordinates);
    if (
      !Array.isArray(box) ||
      box.length !== 4 ||
      !box.every(Number.isFinite) ||
      box[0] < -180 ||
      box[1] < -85.1 ||
      box[2] > 180 ||
      box[3] > 85.1 ||
      box[0] >= box[2] ||
      box[1] >= box[3] ||
      box[0] > w ||
      box[1] > s ||
      box[2] < e ||
      box[3] < n ||
      !Number.isInteger(region.minZoom) ||
      !Number.isInteger(region.maxZoom) ||
      region.minZoom < 0 ||
      region.maxZoom > 22 ||
      region.minZoom > region.maxZoom
    )
      throw new Error("La cobertura offline es inválida para esta ruta.");
    return {
      region: { bounds: box, minZoom: region.minZoom, maxZoom: region.maxZoom },
      metadata,
    };
  } finally {
    clearTimeout(timer);
  }
}
